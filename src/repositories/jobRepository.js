const { ObjectId } = require('mongodb');

class MongoJobRepository {
  constructor(collection) {
    this.collection = collection;
  }

  async create(jobInput) {
    const now = new Date();
    const job = { ...jobInput, createdAt: now, updatedAt: now };
    const { insertedId } = await this.collection.insertOne(job);
    return this.toResponse({ _id: insertedId, ...job });
  }

  async createMany(jobInputs) {
    const now = new Date();
    const jobs = jobInputs.map((job) => ({ ...job, createdAt: now, updatedAt: now }));
    const { insertedIds } = await this.collection.insertMany(jobs, { ordered: true });
    return jobs.map((job, index) => this.toResponse({ _id: insertedIds[index], ...job }));
  }

  async findAll() {
    const jobs = await this.collection.find({}).sort({ createdAt: -1 }).toArray();
    return jobs.map((job) => this.toResponse(job));
  }

  async findActive() {
    const jobs = await this.collection.find({ isActive: { $ne: false } }).sort({ createdAt: -1 }).toArray();
    return jobs.map((job) => this.toResponse(job));
  }

  async findById(id) {
    const objectId = this.toObjectId(id);
    if (!objectId) return null;
    const job = await this.collection.findOne({ _id: objectId });
    return job ? this.toResponse(job) : null;
  }

  async update(id, jobInput) {
    const objectId = this.toObjectId(id);
    if (!objectId) return null;
    const result = await this.collection.findOneAndUpdate(
      { _id: objectId },
      { $set: { ...jobInput, updatedAt: new Date() } },
      { returnDocument: 'after' },
    );
    return result ? this.toResponse(result) : null;
  }

  async delete(id) {
    const objectId = this.toObjectId(id);
    if (!objectId) return false;
    const { deletedCount } = await this.collection.deleteOne({ _id: objectId });
    return deletedCount === 1;
  }

  count() {
    return this.collection.countDocuments();
  }

  toObjectId(id) {
    return ObjectId.isValid(id) ? new ObjectId(id) : null;
  }

  toResponse({ _id, ...job }) {
    return { id: _id.toString(), ...job };
  }
}

module.exports = { MongoJobRepository };
