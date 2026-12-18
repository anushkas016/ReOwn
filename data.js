const categories = [
  ['All items', 'grid'], ['Books', 'book'], ['Notes', 'notebook'],
  ['Electronics', 'headphones'], ['Calculators', 'calculator'], ['Lab supplies', 'flask'],
  ['Hostel essentials', 'lamp'], ['Other', 'box'],
];

const conditions = ['Brand new', 'Like new', 'Excellent', 'Good', 'Fair', 'Used'];
const departments = [
  'Computer Engineering', 'Electronics and Computer Engineering',
  'Electronics and Telecommunication', 'Automation and Robotics', 'Mechanical Engineering',
  'Civil Engineering', 'Information Technology', 'Electrical Engineering', 'Other',
];
const years = ['First Year', 'Second Year', 'Third Year', 'Final Year'];

const sampleListings = [
  { id: 'books', title: 'Engineering maths textbook set', category: 'Books', condition: 'Good', price: 650, department: 'Computer Engineering', year: 'First Year', seller: 'Aanya', image: 'books', description: 'Three engineering maths textbooks with some light pencil notes. All pages are intact. Available for pickup near the library.' },
  { id: 'calculator', title: 'Scientific calculator', category: 'Calculators', condition: 'Like new', price: 850, department: 'Electrical Engineering', year: 'Second Year', seller: 'Rohan', image: 'calculator', description: 'Works perfectly and includes the slide-on cover. I bought it last semester and only used it during exams.' },
  { id: 'headphones', title: 'Wireless over-ear headphones', category: 'Electronics', condition: 'Excellent', price: 1800, department: 'Information Technology', year: 'Third Year', seller: 'Meera', image: 'headphones', description: 'Comfortable wireless headphones with a USB charging cable. Happy to let you try them before campus pickup.' },
  { id: 'backpack', title: 'Olive canvas backpack', category: 'Other', condition: 'Good', price: 550, department: 'Civil Engineering', year: 'Second Year', seller: 'Vikram', image: 'backpack', description: 'Roomy everyday bag with a padded laptop compartment. The straps and zips are in good condition.' },
  { id: 'notes', title: 'First-year class notes bundle', category: 'Notes', condition: 'Excellent', price: 300, department: 'Computer Engineering', year: 'First Year', seller: 'Isha', image: 'notes', description: 'Printed and bound revision notes for first-year maths and computing. Includes worked examples and a quick-reference sheet.' },
  { id: 'lamp', title: 'Compact study lamp', category: 'Hostel essentials', condition: 'Like new', price: 720, department: 'Mechanical Engineering', year: 'Final Year', seller: 'Arjun', image: 'lamp', description: 'A small lamp with warm light and a working bulb. Fits on a hostel study desk or bedside shelf.' },
  { id: 'lab-coat', title: 'Cotton lab coat', category: 'Lab supplies', condition: 'Good', price: 400, department: 'Automation and Robotics', year: 'First Year', seller: 'Nisha', description: 'A freshly washed medium-size lab coat. I can meet by the main gate or outside the lab.' },
  { id: 'thermodynamics', title: 'Applied thermodynamics textbook', category: 'Books', condition: 'Used', price: 490, department: 'Mechanical Engineering', year: 'Third Year', seller: 'Karan', description: 'Used textbook with highlighted chapters. The binding is intact and all problem sets are included.' },
];

const sampleRequests = [
  { id: 'graphics', title: 'Engineering graphics kit', budget: 500, category: 'Lab supplies', description: 'Looking for a drawing board and compass set for first-year graphics lab.', seller: 'Neha' },
  { id: 'physics', title: 'First-year physics notes', budget: 300, category: 'Notes', description: 'I’m looking for a set of notes with worked examples to revise for the next exam.', seller: 'Dev' },
];
