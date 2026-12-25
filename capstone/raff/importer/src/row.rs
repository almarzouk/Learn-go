//! One line of the file, checked. Nothing here touches the database.

/// A row that is safe to load. The texts still belong to the line they came from.
#[derive(Debug, PartialEq)]
pub struct Book<'a> {
    pub isbn: u64,
    pub title: &'a str,
    pub author: &'a str,
    /// In hundredths: money never becomes a float.
    pub price: u64,
    pub stock: u32,
}

/// Why a row was refused: the column and the reason.
#[derive(Debug, PartialEq)]
pub struct Problem {
    pub column: &'static str,
    pub reason: String,
}

fn problem(column: &'static str, reason: impl Into<String>) -> Problem {
    Problem {
        column,
        reason: reason.into(),
    }
}

pub const COLUMNS: [&str; 5] = ["isbn", "title", "author", "price", "stock"];

/// Checks the five fields of a line.
///
/// # Errors
/// The first problem of the row, with the name of its column.
pub fn parse(fields: [&[u8]; 5]) -> Result<Book<'_>, Problem> {
    let mut texts = [""; 5];
    for (i, bytes) in fields.into_iter().enumerate() {
        texts[i] = std::str::from_utf8(bytes)
            .map_err(|_| problem(COLUMNS[i], "not UTF-8 text"))?
            .trim();
        if texts[i].contains('\0') {
            return Err(problem(COLUMNS[i], "contains a zero byte"));
        }
    }
    let [isbn, title, author, price, stock] = texts;
    Ok(Book {
        isbn: parse_isbn(isbn).map_err(|reason| problem("isbn", reason))?,
        title: parse_text(title).map_err(|reason| problem("title", reason))?,
        author: parse_text(author).map_err(|reason| problem("author", reason))?,
        price: parse_price(price).map_err(|reason| problem("price", reason))?,
        stock: stock
            .parse()
            .ok()
            .filter(|&n| n <= 1_000_000)
            .ok_or_else(|| {
                problem(
                    "stock",
                    format!("{stock:?} is not a number from 0 to 1000000"),
                )
            })?,
    })
}

fn parse_text(text: &str) -> Result<&str, String> {
    match text.chars().count() {
        0 => Err("empty".into()),
        1..=300 => Ok(text),
        n => Err(format!("{n} letters, the most is 300")),
    }
}

/// Accepts 13 digits with or without hyphens, and checks the last digit.
fn parse_isbn(text: &str) -> Result<u64, String> {
    if text.is_empty() {
        return Err("empty".into());
    }
    let (mut value, mut sum, mut count) = (0u64, 0, 0);
    for c in text.chars().filter(|&c| c != '-') {
        let digit = c
            .to_digit(10)
            .ok_or_else(|| format!("{text:?} has a letter in it"))?;
        count += 1;
        if count > 13 {
            break;
        }
        sum += digit * if count % 2 == 0 { 3 } else { 1 };
        value = value * 10 + u64::from(digit);
    }
    if count != 13 {
        return Err(format!("{text:?} does not have 13 digits"));
    }
    if sum % 10 != 0 {
        return Err(format!("{text:?} has a wrong last digit"));
    }
    Ok(value)
}

/// Reads "7", "7.5" and "7.50" as 700, 750 and 750.
fn parse_price(text: &str) -> Result<u64, String> {
    let wrong = || format!("{text:?} is not a price such as 7.50");
    let (whole, part) = text.split_once('.').unwrap_or((text, "0"));
    let digits = |s: &str| !s.is_empty() && s.bytes().all(|b| b.is_ascii_digit());
    if !digits(whole) || whole.len() > 8 || !digits(part) || part.len() > 2 {
        return Err(wrong());
    }
    let whole: u64 = whole.parse().map_err(|_| wrong())?;
    let hundredths: u64 = format!("{part:0<2}").parse().map_err(|_| wrong())?;
    Ok(whole * 100 + hundredths)
}

#[cfg(test)]
mod tests {
    use super::*;

    const GOOD: [&str; 5] = ["979-9000-00001-1", " البحر ", "كاتبة", "7.5", "3"];

    fn with(column: usize, text: &str) -> Result<u64, &'static str> {
        let mut fields = GOOD;
        fields[column] = text;
        parse(fields.map(str::as_bytes))
            .map(|b| b.price)
            .map_err(|p| p.column)
    }

    #[test]
    fn a_good_row() {
        let book = parse(GOOD.map(str::as_bytes)).unwrap();
        assert_eq!(
            book,
            Book {
                isbn: 9_799_000_000_011,
                title: "البحر",
                author: "كاتبة",
                price: 750,
                stock: 3
            }
        );
    }

    #[test]
    fn prices() {
        for (text, want) in [
            ("0", 0),
            ("7", 700),
            ("7.5", 750),
            ("7.05", 705),
            ("12345678.99", 1_234_567_899),
        ] {
            assert_eq!(with(3, text), Ok(want), "{text}");
        }
        for text in [
            "",
            "-1",
            "7.",
            ".5",
            "7.555",
            "7,50",
            "1e3",
            "NaN",
            "123456789",
            "٧",
        ] {
            assert_eq!(with(3, text), Err("price"), "{text}");
        }
    }

    #[test]
    fn bad_fields() {
        for (column, text) in [
            (0, ""),
            (0, "9799000000012"),
            (0, "979900000001"),
            (0, "97990000000110"),
            (0, "97990000O0011"),
            (1, ""),
            (1, "   "),
            (2, ""),
            (4, "-1"),
            (4, "1.5"),
            (4, "1000001"),
            (4, ""),
        ] {
            assert_eq!(with(column, text), Err(COLUMNS[column]), "{text:?}");
        }
        assert_eq!(with(1, &"ب".repeat(301)), Err("title"));
        assert_eq!(with(1, "a\0b"), Err("title"));
        let mut fields = GOOD.map(str::as_bytes);
        fields[2] = &[0xC7, 0xE1]; // the same letters in an old Windows encoding
        assert_eq!(parse(fields).unwrap_err().column, "author");
    }
}
