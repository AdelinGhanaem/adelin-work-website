export interface Cert {
  name: string;
  issuer: string;
  /** as written in the CV */
  period?: string;
  /** true when the CV shows a validity range that has ended */
  expired?: boolean;
  /** public verification link, when the CV has one */
  url?: string;
}

// Source: CV, "Professional Certifications". Order follows the CV.
export const certs: Cert[] = [
  { name: 'Google Cloud Certified: Professional Cloud Architect', issuer: 'Google', period: 'Jun 2020 - Jun 2022', expired: true, url: 'https://www.credly.com/badges/51367230-8f76-46e4-b658-c66423ad50bd/public_url' },
  { name: 'Google Cloud Certified: Professional Data Engineer', issuer: 'Google', period: 'Jul 2019 - Jul 2021', expired: true, url: 'https://www.credly.com/earner/earned/badge/2940f0fc-22e3-41e2-998f-70c99b233d92' },
  { name: 'Databricks Fundamentals', issuer: 'Databricks', url: 'https://credentials.databricks.com/3ac129b0-ab21-4757-a9ae-c63d6009adf4#acc.XoOjzBl3' },
  { name: 'Java Multithreading, Concurrency and Performance Optimization', issuer: 'Udemy', url: 'https://www.udemy.com/certificate/UC-5c6def95-0b35-43b3-931f-a585e11a2317/' },
  { name: 'MongoDB Advanced Deployment and Operations', issuer: 'MongoDB Inc.', period: 'Oct 2014' },
  { name: 'MongoDB for Java Developers', issuer: 'MongoDB Inc.', period: 'Oct - Dec 2013' },
  { name: 'CCNA Routing and Switching: Introduction to Networks', issuer: 'Cisco', period: 'Jan - May 2014' },
  { name: 'Cambridge English: B2 Business Vantage (BEC Vantage)', issuer: 'Cambridge University Press', period: 'Jun - Dec 2015' },
  { name: 'Developing Innovative Ideas for New Companies: Entrepreneurship', issuer: 'Coursera', period: 'Sep - Nov 2014' },
  { name: 'Finance for Non-Finance Professionals', issuer: 'Coursera', period: 'Jan 2017 - Jul 2018' },
];
