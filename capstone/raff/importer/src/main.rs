use std::fs::File;
use std::process::ExitCode;
use std::time::Instant;

use anyhow::{Context, Result};
use postgres::{Client, NoTls};

/// 0: every row was good. 2: some rows are in the report. 1: nothing was loaded.
fn main() -> ExitCode {
    match run() {
        Ok(0) => ExitCode::SUCCESS,
        Ok(_) => ExitCode::from(2),
        Err(error) => {
            eprintln!("raff-import: {error:#}");
            ExitCode::FAILURE
        }
    }
}

fn run() -> Result<u64> {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let [catalogue, report] = args.as_slice() else {
        anyhow::bail!(
            "usage: raff-import CATALOGUE.csv REPORT.csv (the database is in DATABASE_URL)"
        );
    };
    let url = std::env::var("DATABASE_URL").context("DATABASE_URL")?;
    let file = File::open(catalogue).with_context(|| catalogue.clone())?;
    let report_file = File::create(report).with_context(|| report.clone())?;
    let mut db = Client::connect(&url, NoTls).context("connecting to the database")?;

    let start = Instant::now();
    let done = raff_import::load::load(&mut db, file, report_file)?;
    println!(
        "{} rows in {:.1} s: {} added, {} updated, {} unchanged, {} refused",
        done.rows,
        start.elapsed().as_secs_f64(),
        done.added,
        done.updated,
        done.rows - done.added - done.updated - done.refused,
        done.refused
    );
    if done.refused > 0 {
        println!("the refused rows are in {report}");
    }
    Ok(done.refused)
}
