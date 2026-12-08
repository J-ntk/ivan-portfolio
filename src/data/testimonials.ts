/**
 * Real client quotes only. The section on the home page stays hidden while this list is empty.
 * Example entry:
 * { quote: 'Ivan rebuilt our site in two weeks…', name: 'Maria P.', role: 'Owner, Karas Restaurant', project: 'karas' }
 */
export type Testimonial = { quote: string; name: string; role: string; project?: string };

export const testimonials: Testimonial[] = [];
