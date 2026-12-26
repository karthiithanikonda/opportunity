import type { Profile } from '../lib/types';

/** An invented student, so that a visitor can see the site at work before typing anything. */
export const EXAMPLE: Profile = {
  name: 'Example Student',
  college: '',
  branch: 'Computer Science',
  year: 3,
  skills: ['Python', 'Machine Learning', 'Git', 'SQL', 'Data Analysis'],
  fields: ['AI & Machine Learning', 'Data Science'],
  interests: ['computing'],
  projects: [{ id: 'example-1', title: 'Crop disease detector', description: 'Finds leaf diseases in photos with Python and machine learning.' }],
};
