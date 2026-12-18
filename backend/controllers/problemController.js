import pool from '../config/db.js';
import {
  calculateNextRevisionDate,
  getTodayDateString,
} from '../utils/revisionDate.js';

const PROBLEM_COLUMNS = `
  id,
  name,
  leetcode_url,
  topic,
  difficulty,
  confidence,
  notes,
  next_revision_date,
  last_revised_at,
  created_at,
  updated_at
`;

export async function getAllProblems(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT ${PROBLEM_COLUMNS}
       FROM problems
       ORDER BY next_revision_date ASC, id DESC`
    );
    return res.json({ problems: rows });
  } catch (error) {
    return next(error);
  }
}

export async function getProblemById(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT ${PROBLEM_COLUMNS}
       FROM problems
       WHERE id = ?`,
      [req.problemId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Problem not found.' });
    }

    return res.json({ problem: rows[0] });
  } catch (error) {
    return next(error);
  }
}

export async function createProblem(req, res, next) {
  try {
    const { name, leetcode_url, topic, difficulty, confidence, notes } =
      req.validatedProblem;
    const nextRevisionDate = calculateNextRevisionDate(confidence);

    const [result] = await pool.execute(
      `INSERT INTO problems
         (name, leetcode_url, topic, difficulty, confidence, notes, next_revision_date)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, leetcode_url, topic, difficulty, confidence, notes, nextRevisionDate]
    );

    const [rows] = await pool.execute(
      `SELECT ${PROBLEM_COLUMNS}
       FROM problems
       WHERE id = ?`,
      [result.insertId]
    );

    return res.status(201).json({ problem: rows[0] });
  } catch (error) {
    return next(error);
  }
}

export async function updateProblem(req, res, next) {
  try {
    const [existingRows] = await pool.execute(
      `SELECT id, confidence, next_revision_date
       FROM problems
       WHERE id = ?`,
      [req.problemId]
    );

    if (existingRows.length === 0) {
      return res.status(404).json({ error: 'Problem not found.' });
    }

    const existing = existingRows[0];
    const { name, leetcode_url, topic, difficulty, confidence, notes } =
      req.validatedProblem;

    // Recalculate revision schedule only when confidence level changes
    const nextRevisionDate =
      confidence !== existing.confidence
        ? calculateNextRevisionDate(confidence)
        : existing.next_revision_date;

    await pool.execute(
      `UPDATE problems
       SET name = ?,
           leetcode_url = ?,
           topic = ?,
           difficulty = ?,
           confidence = ?,
           notes = ?,
           next_revision_date = ?
       WHERE id = ?`,
      [
        name,
        leetcode_url,
        topic,
        difficulty,
        confidence,
        notes,
        nextRevisionDate,
        req.problemId,
      ]
    );

    const [updatedRows] = await pool.execute(
      `SELECT ${PROBLEM_COLUMNS}
       FROM problems
       WHERE id = ?`,
      [req.problemId]
    );

    return res.json({ problem: updatedRows[0] });
  } catch (error) {
    return next(error);
  }
}

export async function updateConfidence(req, res, next) {
  try {
    const [existingRows] = await pool.execute(
      `SELECT id FROM problems WHERE id = ?`,
      [req.problemId]
    );

    if (existingRows.length === 0) {
      return res.status(404).json({ error: 'Problem not found.' });
    }

    const confidence = req.validatedConfidence;
    const nextRevisionDate = calculateNextRevisionDate(confidence);

    await pool.execute(
      `UPDATE problems
       SET confidence = ?,
           next_revision_date = ?
       WHERE id = ?`,
      [confidence, nextRevisionDate, req.problemId]
    );

    const [updatedRows] = await pool.execute(
      `SELECT ${PROBLEM_COLUMNS}
       FROM problems
       WHERE id = ?`,
      [req.problemId]
    );

    return res.json({ problem: updatedRows[0] });
  } catch (error) {
    return next(error);
  }
}

export async function markProblemRevised(req, res, next) {
  try {
    const [existingRows] = await pool.execute(
      `SELECT id, confidence FROM problems WHERE id = ?`,
      [req.problemId]
    );

    if (existingRows.length === 0) {
      return res.status(404).json({ error: 'Problem not found.' });
    }

    const confidence = req.validatedConfidence || existingRows[0].confidence;
    const lastRevisedAt = getTodayDateString();
    const nextRevisionDate = calculateNextRevisionDate(confidence);

    await pool.execute(
      `UPDATE problems
       SET confidence = ?,
           last_revised_at = ?,
           next_revision_date = ?
       WHERE id = ?`,
      [confidence, lastRevisedAt, nextRevisionDate, req.problemId]
    );

    const [updatedRows] = await pool.execute(
      `SELECT ${PROBLEM_COLUMNS}
       FROM problems
       WHERE id = ?`,
      [req.problemId]
    );

    return res.json({ problem: updatedRows[0] });
  } catch (error) {
    return next(error);
  }
}

export async function deleteProblem(req, res, next) {
  try {
    const [result] = await pool.execute(
      `DELETE FROM problems WHERE id = ?`,
      [req.problemId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Problem not found.' });
    }

    return res.json({
      message: 'Problem deleted successfully.',
      id: req.problemId,
    });
  } catch (error) {
    return next(error);
  }
}
