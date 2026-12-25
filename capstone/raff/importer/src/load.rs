//! Reads the file as a stream and loads the good rows in one transaction.

use std::collections::HashSet;
use std::io::{Read, Write};

use anyhow::{Context, Result, bail};
use csv::ByteRecord;
use postgres::Client;

use crate::row::{self, COLUMNS};

#[derive(Debug, Default, PartialEq)]
pub struct Summary {
    pub rows: u64,
    pub refused: u64,
    pub added: u64,
    pub updated: u64,
}

/// Loads `file` and writes one line to `report` for each refused row.
///
/// # Errors
/// When the header is wrong, or the file or the database fails. Then nothing is loaded.
pub fn load(db: &mut Client, file: impl Read, report: impl Write) -> Result<Summary> {
    let mut lines = csv::ReaderBuilder::new().flexible(true).from_reader(file);
    let header = lines.byte_headers()?.clone();
    if !header
        .iter()
        .map(<[u8]>::trim_ascii)
        .eq(COLUMNS.iter().map(|c| c.as_bytes()))
    {
        bail!("the first line must be: {}", COLUMNS.join(","));
    }
    let mut report = csv::Writer::from_writer(report);
    report.write_record(["line", "column", "reason"])?;

    let mut summary = Summary::default();
    let mut tx = db.transaction()?;
    tx.batch_execute(
        "CREATE TEMP TABLE incoming (isbn text, title text, author text, price numeric(10,2), stock integer)
         ON COMMIT DROP",
    )?;
    // The good rows go straight from the file to the server. Only the ISBNs stay in memory.
    let mut copy = csv::Writer::from_writer(tx.copy_in("COPY incoming FROM STDIN (FORMAT csv)")?);
    let mut seen = HashSet::new();
    let mut record = ByteRecord::new();
    while lines.read_byte_record(&mut record)? {
        summary.rows += 1;
        let line = record.position().map_or(0, csv::Position::line);
        let mut refuse = |column: &str, reason: &str| {
            summary.refused += 1;
            report.write_record([&line.to_string(), column, reason])
        };
        let fields: Vec<&[u8]> = record.iter().collect();
        let Ok(fields) = <[&[u8]; 5]>::try_from(fields) else {
            refuse("", &format!("{} columns instead of 5", record.len()))?;
            continue;
        };
        let book = match row::parse(fields) {
            Ok(book) => book,
            Err(problem) => {
                refuse(problem.column, &problem.reason)?;
                continue;
            }
        };
        if !seen.insert(book.isbn) {
            refuse("isbn", "the same ISBN is in an earlier line")?;
            continue;
        }
        copy.write_record([
            &book.isbn.to_string(),
            book.title,
            book.author,
            &format!("{}.{:02}", book.price / 100, book.price % 100),
            &book.stock.to_string(),
        ])?;
    }
    report.flush()?;
    copy.into_inner()
        .map_err(csv::IntoInnerError::into_error)
        .context("sending the rows")?
        .finish()?;

    // The stock of a known book is not touched: it belongs to the orders, not to this file.
    // Rows without a change are skipped, so their version and their ETag stay the same.
    let changed = tx.query_one(
        "WITH changed AS (
           INSERT INTO books (isbn, title, author, price, stock)
           SELECT isbn, title, author, price, stock FROM incoming ORDER BY isbn
           ON CONFLICT (isbn) DO UPDATE
             SET title = excluded.title, author = excluded.author, price = excluded.price, version = books.version + 1
             WHERE (books.title, books.author, books.price) IS DISTINCT FROM (excluded.title, excluded.author, excluded.price)
           RETURNING old.id IS NULL AS added
         )
         SELECT count(*) FILTER (WHERE added), count(*) FILTER (WHERE NOT added) FROM changed",
        &[],
    )?;
    summary.added = changed.get::<_, i64>(0).try_into()?;
    summary.updated = changed.get::<_, i64>(1).try_into()?;
    tx.commit()?;
    Ok(summary)
}
