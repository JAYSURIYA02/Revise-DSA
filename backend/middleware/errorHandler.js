export function notFoundHandler(req, res) {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

// Express identifies error-handling middleware by its 4-argument signature
export function errorHandler(err, req, res, _next) {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: 'Invalid JSON in request body.',
    });
  }

  if (err.code === 'ECONNREFUSED') {
    return res.status(503).json({
      error: 'Cannot connect to MySQL. Ensure MySQL is running and check your .env settings.',
    });
  }

  if (err.code === 'ER_ACCESS_DENIED_ERROR') {
    return res.status(503).json({
      error: 'MySQL authentication failed. Check DB_USER and DB_PASSWORD in your .env file.',
    });
  }

  if (err.code === 'ER_BAD_DB_ERROR') {
    return res.status(503).json({
      error: 'Database not found. Run schema.sql in MySQL to create the revisedsa database.',
    });
  }

  if (err.code === 'ER_NO_SUCH_TABLE') {
    return res.status(503).json({
      error: 'Problems table not found. Run schema.sql in MySQL to create the table.',
    });
  }

  console.error('Unhandled server error:', err);

  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    error:
      process.env.NODE_ENV === 'production'
        ? 'An unexpected server error occurred.'
        : err.message || 'An unexpected server error occurred.',
  });
}
