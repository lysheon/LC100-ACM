let BetterSqlite;
try {
  BetterSqlite = (await import('better-sqlite3')).default;
} catch {
  BetterSqlite = null;
}

export async function createSqliteCompat(filePath) {
  if (BetterSqlite) return new BetterSqlite(filePath);
  const { DatabaseSync } = await import('node:sqlite');
  const raw = new DatabaseSync(filePath);
  let txDepth = 0;
  function wrapStmt(stmt, plucked = false) {
    return {
      pluck(enable = true) {
        return wrapStmt(stmt, enable);
      },
      get(...args) {
        const row = stmt.get(...args);
        if (!plucked || row == null) return row;
        const keys = Object.keys(row);
        return keys.length ? row[keys[0]] : undefined;
      },
      all(...args) {
        const rows = stmt.all(...args);
        if (!plucked) return rows;
        return rows.map(row => {
          const keys = Object.keys(row);
          return keys.length ? row[keys[0]] : undefined;
        });
      },
      run(...args) {
        const res = stmt.run(...args);
        return { changes: Number(res.changes), lastInsertRowid: res.lastInsertRowid };
      },
    };
  }
  function makeTx(fn, beginSql = 'BEGIN') {
    const run = (...args) => {
      const sp = txDepth > 0 ? `sp_${txDepth}` : null;
      raw.exec(sp ? `SAVEPOINT ${sp}` : beginSql);
      txDepth++;
      try {
        const out = fn(...args);
        raw.exec(sp ? `RELEASE SAVEPOINT ${sp}` : 'COMMIT');
        return out;
      } catch (err) {
        try {
          raw.exec(sp ? `ROLLBACK TO SAVEPOINT ${sp}; RELEASE SAVEPOINT ${sp}` : 'ROLLBACK');
        } catch {
          /* ignore */
        }
        throw err;
      } finally {
        txDepth--;
      }
    };
    run.immediate = (...args) => makeTx(fn, 'BEGIN IMMEDIATE')(...args);
    return run;
  }
  return {
    pragma(sql) {
      raw.exec('PRAGMA ' + sql);
    },
    exec(sql) {
      raw.exec(sql);
    },
    prepare(sql) {
      return wrapStmt(raw.prepare(sql));
    },
    transaction(fn) {
      return makeTx(fn);
    },
  };
}
