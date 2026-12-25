//! Needs a `PostgreSQL` 18 server in `TEST_DATABASE_URL`. Every test has a database of its own.

use postgres::{Client, Config, NoTls};
use raff_import::load::{Summary, load};

fn database(name: &str) -> Option<Client> {
    let Ok(url) = std::env::var("TEST_DATABASE_URL") else {
        assert!(
            std::env::var("CI").is_err(),
            "TEST_DATABASE_URL is not set: in CI these tests must run"
        );
        eprintln!("skipped: TEST_DATABASE_URL is not set");
        return None;
    };
    let mut server = Client::connect(&url, NoTls).unwrap();
    server
        .batch_execute(&format!("DROP DATABASE IF EXISTS {name}"))
        .unwrap();
    server
        .batch_execute(&format!("CREATE DATABASE {name}"))
        .unwrap();
    let mut db = url
        .parse::<Config>()
        .unwrap()
        .dbname(name)
        .connect(NoTls)
        .unwrap();
    let mut files: Vec<_> = std::fs::read_dir("../api/migrations")
        .unwrap()
        .map(|f| f.unwrap().path())
        .collect();
    files.sort();
    for file in files
        .iter()
        .filter(|f| f.extension().is_some_and(|e| e == "sql"))
    {
        db.batch_execute(&std::fs::read_to_string(file).unwrap())
            .unwrap();
    }
    Some(db)
}

const FILE: &str = "\
isbn,title,author,price,stock
9799000000011,البحر,كاتبة,7.50,3
9799000000028,\"بيت، وسطران
في العنوان\",كاتب,8,1
9799000000035,سعر سالب,كاتب,-2,1
,بلا رقم,كاتب,5,1
9799000000042,أعمدة ناقصة,كاتب
9799000000011,مكرر في الملف,كاتب,5,1
9799000000059,الأخير,كاتب,4.25,2
";

#[test]
fn bad_rows_are_reported_and_do_not_stop_the_rest() {
    let Some(mut db) = database("test_import_report") else {
        return;
    };
    let mut report = Vec::new();
    let summary = load(&mut db, FILE.as_bytes(), &mut report).unwrap();
    assert_eq!(
        summary,
        Summary {
            rows: 7,
            refused: 4,
            added: 3,
            updated: 0
        }
    );
    // The title of line 3 has two lines, so the bad price is on line 5 of the file and not on line 4.
    assert_eq!(
        String::from_utf8(report).unwrap(),
        "line,column,reason\n\
         5,price,\"\"\"-2\"\" is not a price such as 7.50\"\n\
         6,isbn,empty\n\
         7,,3 columns instead of 5\n\
         8,isbn,the same ISBN is in an earlier line\n"
    );
    let title: String = db
        .query_one("SELECT title FROM books WHERE isbn = '9799000000028'", &[])
        .unwrap()
        .get(0);
    assert_eq!(title, "بيت، وسطران\nفي العنوان");
}

#[test]
fn the_second_run_adds_nothing_and_keeps_the_stock() {
    let Some(mut db) = database("test_import_twice") else {
        return;
    };
    load(&mut db, FILE.as_bytes(), std::io::sink()).unwrap();
    db.execute(
        "UPDATE books SET stock = 1 WHERE isbn = '9799000000011'",
        &[],
    )
    .unwrap(); // two copies were sold

    let again = load(&mut db, FILE.as_bytes(), std::io::sink()).unwrap();
    assert_eq!((again.added, again.updated), (0, 0));

    let dearer = FILE.replace("7.50", "9.00");
    let third = load(&mut db, dearer.as_bytes(), std::io::sink()).unwrap();
    assert_eq!((third.added, third.updated), (0, 1));
    let row = db.query_one("SELECT price::text, stock, version, (SELECT count(*) FROM books) FROM books WHERE isbn = '9799000000011'", &[]).unwrap();
    assert_eq!(
        (
            row.get::<_, &str>(0),
            row.get::<_, i32>(1),
            row.get::<_, i32>(2),
            row.get::<_, i64>(3)
        ),
        ("9.00", 1, 2, 3)
    );
}

#[test]
fn a_file_with_other_columns_is_refused() {
    let Some(mut db) = database("test_import_header") else {
        return;
    };
    let error = load(&mut db, "title,isbn\nx,y\n".as_bytes(), std::io::sink()).unwrap_err();
    assert_eq!(
        error.to_string(),
        "the first line must be: isbn,title,author,price,stock"
    );
}
