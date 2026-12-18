const u = (id: string, w = 900) =>
  `https://images.unsplash.com/photo-${id}?q=80&w=${w}&auto=format&fit=crop`;

export const photos = {
  teamLaptops: u("1522071820081-009f0129c71c", 1400),
  handshake: u("1600880292203-757bb62b4baf", 1200),
  friendsLaughing: u("1529156069898-49953e39b3ac", 1400),
  studentsLaptop: u("1543269865-cbf427effbad", 1200),
  workshop: u("1517245386807-bb43f82c33c4", 1200),
  office: u("1497366754035-f200968a6e72", 1200),
  officeWide: u("1497366216548-37526070297c", 1400),
  stickyNotes: u("1552664730-d307ca884978", 1200),
};

// Every seeded person gets a face; crops vary so repeats don't read as repeats.
const portraits: Record<string, string> = {
  e1: "1573496359142-b8d87734a5a2", e2: "1560250097-0b93528c311a",
  e3: "1544005313-94ddf0286df2", e4: "1507003211169-0a1dd7228f2d",
  e5: "1573497019940-1c28c88b4f3e", e6: "1500648767791-00dcc994a43e",
  e7: "1517841905240-472988babdf9", e8: "1580489944761-15a19d654956",
  e9: "1539571696357-5a69c17a67c6", e10: "1543269865-cbf427effbad",
  e11: "1573496359142-b8d87734a5a2", e12: "1556157382-97eda2d62296",
  f1: "1580489944761-15a19d654956", f2: "1556157382-97eda2d62296",
  f3: "1500648767791-00dcc994a43e", f4: "1573497019940-1c28c88b4f3e",
  f5: "1539571696357-5a69c17a67c6", f6: "1517841905240-472988babdf9",
  f7: "1507003211169-0a1dd7228f2d", f8: "1544005313-94ddf0286df2",
};

export const portrait = (employeeId: string, w = 600) =>
  portraits[employeeId] ? u(portraits[employeeId], w) : null;
