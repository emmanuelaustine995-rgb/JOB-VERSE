import { listPublic, toJob } from '../posts.js';

export default {
  key: 'community', name: 'JobVerse community', mode: 'list', live: true,
  enabled: () => true,
  async fetchAll() { return listPublic().map(toJob); },
};
