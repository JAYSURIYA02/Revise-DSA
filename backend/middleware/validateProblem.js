export const ALLOWED_DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
export const ALLOWED_CONFIDENCES = ['Low', 'Medium', 'High'];

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateProblemId(req, res, next) {
  const rawId = req.params.id;
  if (!/^\d+$/.test(rawId) || Number(rawId) <= 0) {
    return res.status(400).json({
      error: 'Invalid problem ID. Must be a positive integer.',
    });
  }
  req.problemId = Number(rawId);
  return next();
}

export function validateProblemBody(req, res, next) {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const errors = [];

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const leetcodeUrl =
    typeof body.leetcode_url === 'string' ? body.leetcode_url.trim() : '';
  const topic = typeof body.topic === 'string' ? body.topic.trim() : '';
  const difficulty =
    typeof body.difficulty === 'string' ? body.difficulty.trim() : '';
  const confidence =
    typeof body.confidence === 'string' ? body.confidence.trim() : '';
  const notes =
    body.notes === undefined || body.notes === null
      ? ''
      : typeof body.notes === 'string'
        ? body.notes.trim()
        : null;

  if (!name) {
    errors.push('Problem name is required.');
  } else if (name.length > 255) {
    errors.push('Problem name must be 255 characters or fewer.');
  }

  if (!leetcodeUrl) {
    errors.push('LeetCode URL is required.');
  } else if (leetcodeUrl.length > 500) {
    errors.push('LeetCode URL must be 500 characters or fewer.');
  } else if (!isValidHttpUrl(leetcodeUrl)) {
    errors.push('LeetCode URL must be a valid URL starting with http:// or https://.');
  }

  if (!topic) {
    errors.push('Topic is required.');
  } else if (topic.length > 100) {
    errors.push('Topic must be 100 characters or fewer.');
  }

  if (!ALLOWED_DIFFICULTIES.includes(difficulty)) {
    errors.push('Difficulty must be Easy, Medium, or Hard.');
  }

  if (!ALLOWED_CONFIDENCES.includes(confidence)) {
    errors.push('Confidence must be Low, Medium, or High.');
  }

  if (notes === null) {
    errors.push('Notes must be text.');
  } else if (notes.length > 2000) {
    errors.push('Notes must be 2000 characters or fewer.');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      error: errors[0],
      details: errors,
    });
  }

  req.validatedProblem = {
    name,
    leetcode_url: leetcodeUrl,
    topic,
    difficulty,
    confidence,
    notes,
  };

  return next();
}

export function validateConfidenceBody(req, res, next) {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const confidence =
    typeof body.confidence === 'string' ? body.confidence.trim() : '';

  if (!ALLOWED_CONFIDENCES.includes(confidence)) {
    return res.status(400).json({
      error: 'Confidence must be Low, Medium, or High.',
    });
  }

  req.validatedConfidence = confidence;
  return next();
}

export function validateReviseBody(req, res, next) {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  if (body.confidence === undefined || body.confidence === null || body.confidence === '') {
    req.validatedConfidence = null;
    return next();
  }

  const confidence =
    typeof body.confidence === 'string' ? body.confidence.trim() : '';
  if (!ALLOWED_CONFIDENCES.includes(confidence)) {
    return res.status(400).json({
      error: 'Confidence must be Low, Medium, or High.',
    });
  }

  req.validatedConfidence = confidence;
  return next();
}
