const express = require('express');

function validateJob(input) {
  
  const errors = [];
  const email = typeof input.email === 'string' ? input.email.trim() : '';
  const roleInput = input.role === undefined ? input.position : input.role;
  const role = typeof roleInput === 'string' ? roleInput.trim() : '';
  const companyName = typeof input.companyName === 'string' ? input.companyName.trim() : '';
  const recruiterName = typeof input.recruiterName === 'string' ? input.recruiterName.trim() : '';

  if (!email || !/^\S+@\S+\.\S+$/.test(email)) errors.push('email must be a valid email address');
  if (!role) errors.push('role (or position) is required');
  if (companyName && typeof companyName !== 'string') {
    errors.push('companyName must be a string');
  }
  if (recruiterName  && typeof input.recruiterName !== 'string') {
    errors.push('recruiterName must be a string');
  }
  if (input.isRemote !== undefined && typeof input.isRemote !== 'boolean') {
    errors.push('isRemote must be a boolean');
  }
  if (input.isActive !== undefined && typeof input.isActive !== 'boolean') {
    errors.push('isActive must be a boolean');
  }
  if (input.resumeType !== undefined && !['frontend', 'fullStack'].includes(input.resumeType)) {
    errors.push('resumeType must be frontend or fullStack');
  }

  return {
    errors,
    value: {
      email,
      role,
      companyName: companyName || undefined,
      recruiterName: recruiterName || undefined,
      isRemote: input.isRemote === true,
      isActive: input.isActive !== false,
      resumeType: input.resumeType,
    },
  };
}

function createJobRouter({ jobRepository, emailService }) {
  const router = express.Router();

  router.post('/', async (req, res, next) => {
    const { errors, value } = validateJob(req.body || {});
    if (errors.length) return res.status(400).json({ errors });
    try {
      return res.status(201).json(await jobRepository.create(value));
    } catch (error) {
      return next(error);
    }
  });

  router.post('/bulk', async (req, res, next) => {
    const jobs = req.body && req.body.jobs;
    if (!Array.isArray(jobs) || jobs.length === 0) {
      return res.status(400).json({ errors: ['jobs must be a non-empty array'] });
    }

    const validatedJobs = jobs.map(validateJob);
    const invalidJobs = validatedJobs
      .map((item, index) => ({ index, errors: item.errors }))
      .filter((item) => item.errors.length);
    if (invalidJobs.length) return res.status(400).json({ errors: invalidJobs });

    try {
      const createdJobs = await jobRepository.createMany(validatedJobs.map((item) => item.value));
      return res.status(201).json(createdJobs);
    } catch (error) {
      return next(error);
    }
  });

  router.post('/send-now', async (req, res, next) => {
    const { errors, value } = validateJob(req.body || {});
    if (errors.length) return res.status(400).json({ errors });

    try {
      await emailService.sendJobReminder(value);
      if (req.body.id) await jobRepository.recordEmailSent(req.body.id);
      return res.status(202).json({ message: 'Email accepted for delivery' });
    } catch (error) {
      if (error.message === 'SMTP is not configured') {
        return res.status(503).json({ error: error.message });
      }
      return next(error);
    }
  });

  const sendActiveRecipients = async (req, res, next) => {
    try {
      const jobs = await jobRepository.findActive();
      void emailService.sendDailyReminders(
        jobs,
        (job) => jobRepository.recordEmailSent(job.id),
      )
        .then((result) => console.log(`[email] background batch finished sent=${result.sent} failed=${result.failed}`))
        .catch((error) => console.error(`[email] background batch failed error=${error.message}`));

      return res.status(202).json({ message: 'Active recipient email run started', recipients: jobs.length });
    } catch (error) {
      return next(error);
    }
  };

  router.route('/send-active').get(sendActiveRecipients).post(sendActiveRecipients);

  router.patch('/status', async (req, res, next) => {
    const { ids, isActive } = req.body || {};
    if (!Array.isArray(ids) || ids.length === 0 || !ids.every((id) => typeof id === 'string')) {
      return res.status(400).json({ errors: ['ids must be a non-empty array of job IDs'] });
    }
    if (typeof isActive !== 'boolean') return res.status(400).json({ errors: ['isActive must be a boolean'] });

    try {
      const updated = await jobRepository.updateStatus(ids, isActive);
      return res.json({ updated, isActive });
    } catch (error) {
      return next(error);
    }
  });

  router.get('/', async (req, res, next) => {
    try {
      return res.json(await jobRepository.findAll());
    } catch (error) {
      return next(error);
    }
  });

  router.get('/:id', async (req, res, next) => {
    let job;
    try {
      job = await jobRepository.findById(req.params.id);
    } catch (error) {
      return next(error);
    }
    if (!job) return res.status(404).json({ error: 'Job not found' });
    return res.json(job);
  });

  router.put('/:id', async (req, res, next) => {
    const { errors, value } = validateJob(req.body || {});
    if (errors.length) return res.status(400).json({ errors });

    let job;
    try {
      job = await jobRepository.update(req.params.id, value);
    } catch (error) {
      return next(error);
    }
    if (!job) return res.status(404).json({ error: 'Job not found' });
    return res.json(job);
  });

  router.delete('/:id', async (req, res, next) => {
    try {
      if (!await jobRepository.delete(req.params.id)) return res.status(404).json({ error: 'Job not found' });
    } catch (error) {
      return next(error);
    }
    return res.status(204).send();
  });

  return router;
}

module.exports = { createJobRouter };
