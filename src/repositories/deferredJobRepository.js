class DeferredJobRepository {
  constructor() {
    this.repository = null;
  }

  set(repository) {
    this.repository = repository;
  }

  isReady() {
    return this.repository !== null;
  }

  getRepository() {
    if (!this.repository) {
      const error = new Error('Database is still connecting');
      error.code = 'DATABASE_NOT_READY';
      throw error;
    }
    return this.repository;
  }

  create(...args) { return this.getRepository().create(...args); }
  createMany(...args) { return this.getRepository().createMany(...args); }
  findAll(...args) { return this.getRepository().findAll(...args); }
  findActive(...args) { return this.getRepository().findActive(...args); }
  findById(...args) { return this.getRepository().findById(...args); }
  update(...args) { return this.getRepository().update(...args); }
  updateStatus(...args) { return this.getRepository().updateStatus(...args); }
  recordEmailSent(...args) { return this.getRepository().recordEmailSent(...args); }
  delete(...args) { return this.getRepository().delete(...args); }
  count(...args) { return this.getRepository().count(...args); }
}

module.exports = { DeferredJobRepository };
