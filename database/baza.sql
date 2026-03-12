CREATE TABLE user (
    email VARCHAR(50) NOT NULL UNIQUE,
    pass VARCHAR(50) NOT NULL,
    username VARCHAR(50),
    angle INT,
    n1 REAL,
    n2 REAL
);

INSERT INTO user (email, pass, username) VALUES ('a', 'a', 'Default User');