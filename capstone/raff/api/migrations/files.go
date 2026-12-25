// Package migrations holds the numbered SQL files, compiled into the program.
package migrations

import "embed"

//go:embed *.sql
var Files embed.FS
