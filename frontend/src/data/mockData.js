import { EVENT_CATEGORY, EVENT_STATUS, PAYMENT_STATUS, REGISTRATION_FIELD_TYPE } from '../utils/constants';

export const INITIAL_USERS = [
  {
    id: 'user-admin-1',
    name: 'Rohan Sharma',
    email: 'rohan.admin@nitc.ac.in',
    phoneNumber: '+91 98450 12345',
    organization: 'National Institute of Technology Calicut',
    avatar: 'RS',
    editorFests: ['fest-dhanak-26']
  }
];

export const INITIAL_FESTS = [
  {
    id: 'fest-ragam-27',
    name: "Ragam '27",
    tagline: 'Annual Cultural Festival of NIT Calicut',
    startDate: '2026-10-14',
    endDate: '2026-10-17',
    ownerId: 'user-admin-1',
    bankDetails: {
      accountHolder: 'Ragam Cultural Organizing Committee',
      accountNumber: '••••••••4092',
      bankName: 'HDFC Bank',
      ifscCode: 'HDFC0001245',
      branch: 'NIT Calicut Campus Branch'
    },
    metrics: {
      totalRevenue: 1040000,
      totalTicketsSold: 2390,
      totalOrders: 1820,
      totalAttendees: 2390,
      eventsCount: 4
    }
  },
  {
    id: 'fest-tathva-26',
    name: "Tathva '26",
    tagline: 'Annual Techno-Management Fest',
    startDate: '2026-11-06',
    endDate: '2026-11-09',
    ownerId: 'user-admin-1',
    bankDetails: {
      accountHolder: 'Tathva Technology Committee',
      accountNumber: '••••••••6714',
      bankName: 'State Bank of India',
      ifscCode: 'SBIN0008543',
      branch: 'REC Chathamangalam'
    },
    metrics: {
      totalRevenue: 361000,
      totalTicketsSold: 470,
      totalOrders: 390,
      totalAttendees: 470,
      eventsCount: 3
    }
  },
  {
    id: 'fest-techfest-26',
    name: 'NITC Winter Conclave',
    tagline: 'Inter-College Research & Entrepreneurship Summit',
    startDate: '2027-02-12',
    endDate: '2027-02-14',
    ownerId: 'user-admin-1',
    bankDetails: {
      accountHolder: 'NITC Academic Conclave Account',
      accountNumber: '••••••••9821',
      bankName: 'ICICI Bank',
      ifscCode: 'ICIC0003412',
      branch: 'Mavoor Road Branch'
    },
    metrics: {
      totalRevenue: 0,
      totalTicketsSold: 0,
      totalOrders: 0,
      totalAttendees: 0,
      eventsCount: 1
    }
  },
  {
    id: 'fest-dhanak-26',
    name: "Dhanak '26",
    tagline: 'Annual Cultural Festival of IIST Trivandrum',
    startDate: '2026-11-20',
    endDate: '2026-11-23',
    ownerId: 'user-admin-ext', // Owned by external host account
    bankDetails: {
      accountHolder: 'Dhanak Student Activity Council',
      accountNumber: '••••••••8819',
      bankName: 'Canara Bank',
      ifscCode: 'CNRB0002144',
      branch: 'Valiamala Branch'
    },
    metrics: {
      totalRevenue: 240000,
      totalTicketsSold: 850,
      totalOrders: 620,
      totalAttendees: 850,
      eventsCount: 2
    }
  }
];

export const INITIAL_STANDALONE_EVENTS = [
  {
    id: 'event-ai-bootcamp',
    name: 'National AI & Generative Agents Bootcamp',
    category: EVENT_CATEGORY.WORKSHOPS,
    description: 'Intensive two-day hands-on workshop building production agentic workflows, LLM orchestration, and fine-tuning with industry engineers.',
    date: '2026-10-24',
    time: '09:00 AM – 05:00 PM',
    venue: 'CSE Department Lab 3 & Online',
    registrationStartAt: '2026-10-01T09:00:00+05:30',
    registrationEndAt: '2026-10-23T23:59:00+05:30',
    status: EVENT_STATUS.OPEN,
    ownerId: 'user-admin-1',
    registrationFields: [
      {
        id: 'fld-ai-1',
        name: 'College / Organization',
        key: 'organization',
        type: REGISTRATION_FIELD_TYPE.TEXT,
        isRequired: true,
        options: null,
        displayOrder: 1
      },
      {
        id: 'fld-ai-2',
        name: 'Phone Number',
        key: 'phoneNumber',
        type: REGISTRATION_FIELD_TYPE.PHONE,
        isRequired: true,
        options: null,
        displayOrder: 2
      },
      {
        id: 'fld-ai-3',
        name: 'Track Selection',
        key: 'trackSelection',
        type: REGISTRATION_FIELD_TYPE.MULTI_SELECT,
        isRequired: true,
        options: ['LLM Orchestration', 'Fine-Tuning', 'Agent Evaluation'],
        displayOrder: 3
      },
      {
        id: 'fld-ai-4',
        name: 'GitHub / Portfolio URL',
        key: 'portfolioUrl',
        type: REGISTRATION_FIELD_TYPE.URL,
        isRequired: false,
        options: null,
        displayOrder: 4
      }
    ],
    bankDetails: {
      accountHolder: 'AI Workshop Executive Committee',
      accountNumber: '••••••••3198',
      bankName: 'Axis Bank',
      ifscCode: 'UTIB0001844',
      branch: 'Calicut City Branch'
    },
    metrics: {
      totalRevenue: 149700,
      totalTicketsSold: 150,
      totalOrders: 132,
      totalAttendees: 150
    }
  },
  {
    id: 'event-hack-summit',
    name: 'Inter-College 36hr Hackathon',
    category: EVENT_CATEGORY.HACKATHONS,
    description: 'Flagship open innovation hackathon with hardware and software tracks, sponsor mentorship, and ₹2,00,000 prize pool.',
    date: '2027-02-20',
    time: '06:00 PM onwards',
    venue: 'Center for Innovation & Entrepreneurship (IEDC)',
    registrationStartAt: '2027-01-15T09:00:00+05:30',
    registrationEndAt: '2027-02-18T23:59:00+05:30',
    status: EVENT_STATUS.OPEN,
    ownerId: 'user-admin-1',
    registrationFields: [
      {
        id: 'fld-hack-1',
        name: 'Team Name',
        key: 'teamName',
        type: REGISTRATION_FIELD_TYPE.TEXT,
        isRequired: true,
        options: null,
        displayOrder: 1
      },
      {
        id: 'fld-hack-2',
        name: 'Team Size',
        key: 'teamSize',
        type: REGISTRATION_FIELD_TYPE.NUMBER,
        isRequired: true,
        options: null,
        displayOrder: 2
      },
      {
        id: 'fld-hack-3',
        name: 'T-Shirt Size',
        key: 'tShirtSize',
        type: REGISTRATION_FIELD_TYPE.SELECT,
        isRequired: true,
        options: ['S', 'M', 'L', 'XL', 'XXL'],
        displayOrder: 3
      },
      {
        id: 'fld-hack-4',
        name: 'Agree to Hackathon Code of Conduct',
        key: 'agreeCodeOfConduct',
        type: REGISTRATION_FIELD_TYPE.BOOLEAN,
        isRequired: true,
        options: null,
        displayOrder: 4
      }
    ],
    bankDetails: {
      accountHolder: 'NITC Innovation Council Hack Account',
      accountNumber: '••••••••7725',
      bankName: 'HDFC Bank',
      ifscCode: 'HDFC0001245',
      branch: 'Campus Branch'
    },
    metrics: {
      totalRevenue: 84000,
      totalTicketsSold: 70,
      totalOrders: 70,
      totalAttendees: 70
    }
  }
];

export const INITIAL_CHILD_EVENTS = [
  // Child events under Ragam '27
  {
    id: 'ev-ragam-pronight',
    festId: 'fest-ragam-27',
    name: 'Ragam 27 Pro-Night (Live Concert)',
    category: EVENT_CATEGORY.OTHERS,
    date: '2026-10-16',
    time: '07:00 PM',
    venue: 'Main Arena Stage',
    description: 'Headline live artist concert featuring leading national artists, stadium sound, and vibrant lighting.',
    registrationStartAt: '2026-09-20T09:00:00+05:30',
    status: EVENT_STATUS.COMPLETED,
    registrationFields: [
      {
        id: 'fld-pro-1',
        name: 'Phone Number',
        key: 'phoneNumber',
        type: REGISTRATION_FIELD_TYPE.PHONE,
        isRequired: true,
        options: null,
        displayOrder: 1
      },
      {
        id: 'fld-pro-2',
        name: 'College ID / Roll Number',
        key: 'collegeId',
        type: REGISTRATION_FIELD_TYPE.TEXT,
        isRequired: false,
        options: null,
        displayOrder: 2
      }
    ],
    metrics: {
      ticketsSold: 1560,
      capacity: 1600,
      revenue: 780000,
      ordersCount: 1220,
      attendeesCount: 1560
    }
  },
  {
    id: 'ev-ragam-battlebands',
    festId: 'fest-ragam-27',
    name: 'Battle of the Bands',
    category: EVENT_CATEGORY.OTHERS,
    date: '2026-10-15',
    time: '05:00 PM',
    venue: 'Open Air Theatre',
    description: 'Premier national rock band competition with collegiate and independent bands competing live.',
    registrationStartAt: '2026-09-20T09:00:00+05:30',
    status: EVENT_STATUS.OPEN,
    registrationFields: [
      {
        id: 'fld-bob-1',
        name: 'Band Name',
        key: 'bandName',
        type: REGISTRATION_FIELD_TYPE.TEXT,
        isRequired: true,
        options: null,
        displayOrder: 1
      },
      {
        id: 'fld-bob-2',
        name: 'Demo Track URL',
        key: 'demoTrackUrl',
        type: REGISTRATION_FIELD_TYPE.URL,
        isRequired: true,
        options: null,
        displayOrder: 2
      }
    ],
    metrics: {
      ticketsSold: 320,
      capacity: 350,
      revenue: 120000,
      ordersCount: 260,
      attendeesCount: 320
    }
  },
  {
    id: 'ev-ragam-couture',
    festId: 'fest-ragam-27',
    name: 'Kalakriti Choreonite',
    category: EVENT_CATEGORY.OTHERS,
    date: '2026-10-14',
    time: '06:00 PM',
    venue: 'Main Arena Stage',
    description: 'Inter-college collegiate dance competition showcasing high-energy western and fusion choreography.',
    registrationStartAt: '2026-09-20T09:00:00+05:30',
    status: EVENT_STATUS.CLOSED,
    registrationFields: [
      {
        id: 'fld-cho-1',
        name: 'College / Organization',
        key: 'organization',
        type: REGISTRATION_FIELD_TYPE.TEXT,
        isRequired: true,
        options: null,
        displayOrder: 1
      }
    ],
    metrics: {
      ticketsSold: 330,
      capacity: 400,
      revenue: 65000,
      ordersCount: 220,
      attendeesCount: 330
    }
  },
  {
    id: 'ev-ragam-gaming',
    festId: 'fest-ragam-27',
    name: 'Apex Esports Arena',
    category: EVENT_CATEGORY.OTHERS,
    date: '2026-10-15',
    time: '10:00 AM',
    venue: 'Student Activity Center',
    description: 'Competitive Valorant, FIFA, and BGMI multi-day campus gaming tournament.',
    registrationStartAt: '2026-09-25T10:00:00+05:30',
    status: EVENT_STATUS.OPEN,
    registrationFields: [
      {
        id: 'fld-esp-1',
        name: 'In-Game Username',
        key: 'inGameUsername',
        type: REGISTRATION_FIELD_TYPE.TEXT,
        isRequired: true,
        options: null,
        displayOrder: 1
      },
      {
        id: 'fld-esp-2',
        name: 'Game Title',
        key: 'gameTitle',
        type: REGISTRATION_FIELD_TYPE.SELECT,
        isRequired: true,
        options: ['Valorant', 'FIFA', 'BGMI'],
        displayOrder: 2
      }
    ],
    metrics: {
      ticketsSold: 180,
      capacity: 200,
      revenue: 75000,
      ordersCount: 120,
      attendeesCount: 180
    }
  },

  // Child events under Tathva '26
  {
    id: 'ev-tathva-robowars',
    festId: 'fest-tathva-26',
    name: 'RoboWars National Championship',
    category: EVENT_CATEGORY.OTHERS,
    date: '2026-11-07',
    time: '11:00 AM',
    venue: 'Outdoor Combat Arena',
    description: 'Fierce combat robotics duel featuring 15kg and 30kg remote-controlled machines in a steel cage.',
    registrationStartAt: '2026-10-15T09:00:00+05:30',
    status: EVENT_STATUS.OPEN,
    registrationFields: [
      {
        id: 'fld-robo-1',
        name: 'Weight Category',
        key: 'weightCategory',
        type: REGISTRATION_FIELD_TYPE.SELECT,
        isRequired: true,
        options: ['15 kg', '30 kg'],
        displayOrder: 1
      }
    ],
    metrics: {
      ticketsSold: 60,
      capacity: 64,
      revenue: 180000,
      ordersCount: 60,
      attendeesCount: 60
    }
  },
  {
    id: 'ev-tathva-hackathon',
    festId: 'fest-tathva-26',
    name: '36-Hour Hackathon 3.0',
    category: EVENT_CATEGORY.HACKATHONS,
    date: '2026-11-08',
    time: '09:00 AM',
    venue: 'Software Engineering Labs',
    description: 'Non-stop software hackathon across Web3, FinTech, and Generative AI problem statements.',
    registrationStartAt: '2027-01-10T09:00:00+05:30',
    status: EVENT_STATUS.OPEN,
    registrationFields: [
      {
        id: 'fld-thack-1',
        name: 'Team Name',
        key: 'teamName',
        type: REGISTRATION_FIELD_TYPE.TEXT,
        isRequired: true,
        options: null,
        displayOrder: 1
      },
      {
        id: 'fld-thack-2',
        name: 'Problem Tracks',
        key: 'problemTracks',
        type: REGISTRATION_FIELD_TYPE.MULTI_SELECT,
        isRequired: true,
        options: ['Web3', 'FinTech', 'Generative AI'],
        displayOrder: 2
      }
    ],
    metrics: {
      ticketsSold: 240,
      capacity: 250,
      revenue: 96000,
      ordersCount: 200,
      attendeesCount: 240
    }
  },
  {
    id: 'ev-tathva-evworkshop',
    festId: 'fest-tathva-26',
    name: 'EV Powertrain & Battery Tech Workshop',
    category: EVENT_CATEGORY.WORKSHOPS,
    date: '2026-11-06',
    time: '10:00 AM',
    venue: 'Mechanical Seminar Hall',
    description: 'Certified hands-on workshop on electric motor drives, BMS integration, and battery thermal modeling.',
    registrationStartAt: '2026-10-10T09:00:00+05:30',
    status: EVENT_STATUS.COMPLETED,
    registrationFields: [
      {
        id: 'fld-ev-1',
        name: 'Department / Branch',
        key: 'department',
        type: REGISTRATION_FIELD_TYPE.TEXT,
        isRequired: true,
        options: null,
        displayOrder: 1
      }
    ],
    metrics: {
      ticketsSold: 170,
      capacity: 180,
      revenue: 85000,
      ordersCount: 130,
      attendeesCount: 170
    }
  },

  // Child event under Winter Conclave
  {
    id: 'ev-conclave-keynote',
    festId: 'fest-techfest-26',
    name: 'DeepTech Innovation Keynote',
    category: EVENT_CATEGORY.OTHERS,
    date: '2027-02-13',
    time: '02:00 PM',
    venue: 'Auditorium Main',
    description: 'Keynote panels with deep-tech founders and university research incubators.',
    registrationStartAt: '2027-01-20T09:00:00+05:30',
    status: EVENT_STATUS.DRAFT,
    registrationFields: [],
    metrics: {
      ticketsSold: 0,
      capacity: 300,
      revenue: 0,
      ordersCount: 0,
      attendeesCount: 0
    }
  },
  {
    id: 'ev-dhanak-choreo',
    festId: 'fest-dhanak-26',
    name: 'ChoreoNight National Dance Championship',
    category: EVENT_CATEGORY.OTHERS,
    date: '2026-11-21',
    time: '06:30 PM',
    venue: 'Valiamala Open Air Amphitheatre',
    ticketPrice: 199,
    capacity: 350,
    registrationStartAt: '2026-10-20T09:00:00+05:30',
    status: EVENT_STATUS.OPEN,
    description: 'Premier national inter-college Western and Eastern group choreography competition.',
    registrationFields: [
      {
        id: 'fld-dhanak-1',
        name: 'Team Captain Phone',
        key: 'captainPhone',
        type: REGISTRATION_FIELD_TYPE.PHONE,
        isRequired: true,
        options: null,
        displayOrder: 1
      }
    ],
    metrics: {
      ticketsSold: 280,
      capacity: 350,
      revenue: 55720,
      ordersCount: 210,
      attendeesCount: 280
    }
  },
  {
    id: 'ev-dhanak-astro',
    festId: 'fest-dhanak-26',
    name: 'Inter-College Space & Astronomy Hack',
    category: EVENT_CATEGORY.HACKATHONS,
    date: '2026-11-22',
    time: '10:00 AM',
    venue: 'Space Tech Complex Auditorium',
    ticketPrice: 149,
    capacity: 150,
    registrationStartAt: '2027-01-25T10:00:00+05:30',
    status: EVENT_STATUS.OPEN,
    description: 'Solve real orbital mechanics and satellite telemetry case studies with ISRO scientists.',
    registrationFields: [
      {
        id: 'fld-astro-1',
        name: 'College / Organization',
        key: 'organization',
        type: REGISTRATION_FIELD_TYPE.TEXT,
        isRequired: true,
        options: null,
        displayOrder: 1
      },
      {
        id: 'fld-astro-2',
        name: 'LinkedIn Profile URL',
        key: 'linkedinUrl',
        type: REGISTRATION_FIELD_TYPE.URL,
        isRequired: false,
        options: null,
        displayOrder: 2
      }
    ],
    metrics: {
      ticketsSold: 120,
      capacity: 150,
      revenue: 17880,
      ordersCount: 95,
      attendeesCount: 120
    }
  }
];

export const INITIAL_TICKETS = [
  // Tickets for Ragam Pro-Night
  {
    id: 'tkt-ragam-pro-gen',
    eventId: 'ev-ragam-pronight',
    name: 'General Fest Pass',
    price: 399,
    capacity: 1200,
    sold: 1180,
    description: 'Access to Pro-Night concert standing grounds and fest village.',
    saleEndDate: '2026-10-16',
    status: 'Active'
  },
  {
    id: 'tkt-ragam-pro-vip',
    eventId: 'ev-ragam-pronight',
    name: 'VIP Front-Row Zone',
    price: 899,
    capacity: 400,
    sold: 380,
    description: 'Designated elevated viewing zone, priority entry, and commemorative lanyard.',
    saleEndDate: '2026-10-16',
    status: 'Active'
  },
  // Tickets for Battle of the Bands
  {
    id: 'tkt-ragam-bob-band',
    eventId: 'ev-ragam-battlebands',
    name: 'Band Registration (Team of 5)',
    price: 1500,
    capacity: 20,
    sold: 20,
    description: 'Stage slot, soundcheck pass, and green room access.',
    saleEndDate: '2026-10-14',
    status: 'Sold Out'
  },
  {
    id: 'tkt-ragam-bob-aud',
    eventId: 'ev-ragam-battlebands',
    name: 'Audience Entry Pass',
    price: 299,
    capacity: 330,
    sold: 300,
    description: 'Audience gallery seating pass.',
    saleEndDate: '2026-10-15',
    status: 'Active'
  },
  // Standalone Event Tickets
  {
    id: 'tkt-ai-student',
    eventId: 'event-ai-bootcamp',
    name: 'Student Pass',
    price: 899,
    capacity: 100,
    sold: 100,
    description: 'Includes lab access, cloud credits, and certificate.',
    saleEndDate: '2026-10-23',
    status: 'Sold Out'
  },
  {
    id: 'tkt-ai-pro',
    eventId: 'event-ai-bootcamp',
    name: 'Professional / Researcher Pass',
    price: 1499,
    capacity: 50,
    sold: 50,
    description: 'Lab access, GPU quota, dinner with keynote speakers.',
    saleEndDate: '2026-10-23',
    status: 'Sold Out'
  }
];

export const INITIAL_ORDERS = [
  {
    id: 'ORD-9021',
    festId: 'fest-ragam-27',
    eventId: 'ev-ragam-pronight',
    eventName: 'Ragam 27 Pro-Night (Live Concert)',
    buyerName: 'Aravind Krishnan',
    buyerEmail: 'aravind.k@gmail.com',
    buyerPhone: '+91 98950 11223',
    ticketQuantity: 2,
    ticketType: 'General Fest Pass',
    amount: 798,
    status: PAYMENT_STATUS.PAID,
    date: '2026-10-12T14:20:00Z',
    paymentMethod: 'UPI (GPay)'
  },
  {
    id: 'ORD-9022',
    festId: 'fest-ragam-27',
    eventId: 'ev-ragam-pronight',
    eventName: 'Ragam 27 Pro-Night (Live Concert)',
    buyerName: 'Sneha Menon',
    buyerEmail: 'sneha.m@outlook.com',
    buyerPhone: '+91 97441 33445',
    ticketQuantity: 1,
    ticketType: 'VIP Front-Row Zone',
    amount: 899,
    status: PAYMENT_STATUS.PAID,
    date: '2026-10-12T15:10:00Z',
    paymentMethod: 'Card (Visa)'
  },
  {
    id: 'ORD-9023',
    festId: 'fest-ragam-27',
    eventId: 'ev-ragam-battlebands',
    eventName: 'Battle of the Bands',
    buyerName: 'Varun Pillai',
    buyerEmail: 'varun.pillai@yahoo.com',
    buyerPhone: '+91 94471 99887',
    ticketQuantity: 2,
    ticketType: 'Audience Entry Pass',
    amount: 598,
    status: PAYMENT_STATUS.PAID,
    date: '2026-10-13T09:45:00Z',
    paymentMethod: 'UPI (PhonePe)'
  },
  {
    id: 'ORD-9024',
    festId: 'fest-ragam-27',
    eventId: 'ev-ragam-gaming',
    eventName: 'Apex Esports Arena',
    buyerName: 'Nikhil Raj',
    buyerEmail: 'nikhil.raj@gmail.com',
    buyerPhone: '+91 98460 55667',
    ticketQuantity: 1,
    ticketType: 'Esports Participant Pass',
    amount: 300,
    status: PAYMENT_STATUS.PAID,
    date: '2026-10-13T11:30:00Z',
    paymentMethod: 'UPI (Paytm)'
  },
  {
    id: 'ORD-9025',
    festId: 'fest-ragam-27',
    eventId: 'ev-ragam-pronight',
    eventName: 'Ragam 27 Pro-Night (Live Concert)',
    buyerName: 'Ananya Thomas',
    buyerEmail: 'ananya.t@gmail.com',
    buyerPhone: '+91 94950 44556',
    ticketQuantity: 1,
    ticketType: 'General Fest Pass',
    amount: 399,
    status: PAYMENT_STATUS.REFUNDED,
    date: '2026-10-11T18:00:00Z',
    paymentMethod: 'UPI (GPay)'
  },

  // Tathva Orders
  {
    id: 'ORD-8011',
    festId: 'fest-tathva-26',
    eventId: 'ev-tathva-robowars',
    eventName: 'RoboWars National Championship',
    buyerName: 'Karthik S.',
    buyerEmail: 'karthik.s@iitm.ac.in',
    buyerPhone: '+91 98840 12345',
    ticketQuantity: 1,
    ticketType: 'Team Combat Slot',
    amount: 3000,
    status: PAYMENT_STATUS.PAID,
    date: '2026-11-01T10:15:00Z',
    paymentMethod: 'NetBanking'
  },
  {
    id: 'ORD-8012',
    festId: 'fest-tathva-26',
    eventId: 'ev-tathva-hackathon',
    eventName: '36-Hour Hackathon 3.0',
    buyerName: 'Meera Nambiar',
    buyerEmail: 'meera.n@nitc.ac.in',
    buyerPhone: '+91 97450 67890',
    ticketQuantity: 1,
    ticketType: 'Hacker Team Pass (x4)',
    amount: 1600,
    status: PAYMENT_STATUS.PAID,
    date: '2026-11-02T16:40:00Z',
    paymentMethod: 'UPI (GPay)'
  },

  // Standalone Event Orders
  {
    id: 'ORD-7001',
    festId: null,
    eventId: 'event-ai-bootcamp',
    eventName: 'National AI & Generative Agents Bootcamp',
    buyerName: 'Deepak Varma',
    buyerEmail: 'deepak.v@bits-p.ac.in',
    buyerPhone: '+91 98450 88990',
    ticketQuantity: 1,
    ticketType: 'Student Pass',
    amount: 899,
    status: PAYMENT_STATUS.PAID,
    date: '2026-10-18T12:00:00Z',
    paymentMethod: 'UPI (PhonePe)'
  }
];

export const INITIAL_ATTENDEES = [
  {
    id: 'ATT-1001',
    orderId: 'ORD-9021',
    festId: 'fest-ragam-27',
    eventId: 'ev-ragam-pronight',
    eventName: 'Ragam 27 Pro-Night (Live Concert)',
    ticketType: 'General Fest Pass',
    ticketCode: 'RAGAM-GEN-1001',
    name: 'Aravind Krishnan',
    email: 'aravind.k@gmail.com',
    phone: '+91 98950 11223',
    registrationDate: '2026-10-12',
    status: 'Confirmed'
  },
  {
    id: 'ATT-1002',
    orderId: 'ORD-9021',
    festId: 'fest-ragam-27',
    eventId: 'ev-ragam-pronight',
    eventName: 'Ragam 27 Pro-Night (Live Concert)',
    ticketType: 'General Fest Pass',
    ticketCode: 'RAGAM-GEN-1002',
    name: 'Rahul R. Shenoy',
    email: 'rahul.shenoy@gmail.com',
    phone: '+91 98950 11224',
    registrationDate: '2026-10-12',
    status: 'Confirmed'
  },
  {
    id: 'ATT-1003',
    orderId: 'ORD-9022',
    festId: 'fest-ragam-27',
    eventId: 'ev-ragam-pronight',
    eventName: 'Ragam 27 Pro-Night (Live Concert)',
    ticketType: 'VIP Front-Row Zone',
    ticketCode: 'RAGAM-VIP-2001',
    name: 'Sneha Menon',
    email: 'sneha.m@outlook.com',
    phone: '+91 97441 33445',
    registrationDate: '2026-10-12',
    status: 'Confirmed'
  },
  {
    id: 'ATT-1004',
    orderId: 'ORD-9023',
    festId: 'fest-ragam-27',
    eventId: 'ev-ragam-battlebands',
    eventName: 'Battle of the Bands',
    ticketType: 'Audience Entry Pass',
    ticketCode: 'BOB-AUD-3001',
    name: 'Varun Pillai',
    email: 'varun.pillai@yahoo.com',
    phone: '+91 94471 99887',
    registrationDate: '2026-10-13',
    status: 'Confirmed'
  },
  {
    id: 'ATT-1005',
    orderId: 'ORD-9023',
    festId: 'fest-ragam-27',
    eventId: 'ev-ragam-battlebands',
    eventName: 'Battle of the Bands',
    ticketType: 'Audience Entry Pass',
    ticketCode: 'BOB-AUD-3002',
    name: 'Gautham V.',
    email: 'gautham.v@gmail.com',
    phone: '+91 94471 99888',
    registrationDate: '2026-10-13',
    status: 'Confirmed'
  },
  {
    id: 'ATT-1006',
    orderId: 'ORD-9024',
    festId: 'fest-ragam-27',
    eventId: 'ev-ragam-gaming',
    eventName: 'Apex Esports Arena',
    ticketType: 'Esports Participant Pass',
    ticketCode: 'ESP-PAR-4001',
    name: 'Nikhil Raj',
    email: 'nikhil.raj@gmail.com',
    phone: '+91 98460 55667',
    registrationDate: '2026-10-13',
    status: 'Confirmed'
  },

  // Tathva Attendees
  {
    id: 'ATT-2001',
    orderId: 'ORD-8011',
    festId: 'fest-tathva-26',
    eventId: 'ev-tathva-robowars',
    eventName: 'RoboWars National Championship',
    ticketType: 'Team Combat Slot',
    ticketCode: 'ROBO-CMB-101',
    name: 'Karthik S.',
    email: 'karthik.s@iitm.ac.in',
    phone: '+91 98840 12345',
    registrationDate: '2026-11-01',
    status: 'Confirmed'
  },
  {
    id: 'ATT-2002',
    orderId: 'ORD-8012',
    festId: 'fest-tathva-26',
    eventId: 'ev-tathva-hackathon',
    eventName: '36-Hour Hackathon 3.0',
    ticketType: 'Hacker Team Pass (x4)',
    ticketCode: 'HACK-TM-201',
    name: 'Meera Nambiar',
    email: 'meera.n@nitc.ac.in',
    phone: '+91 97450 67890',
    registrationDate: '2026-11-02',
    status: 'Confirmed'
  },

  // Standalone Attendees
  {
    id: 'ATT-3001',
    orderId: 'ORD-7001',
    festId: null,
    eventId: 'event-ai-bootcamp',
    eventName: 'National AI & Generative Agents Bootcamp',
    ticketType: 'Student Pass',
    ticketCode: 'AI-STU-001',
    name: 'Deepak Varma',
    email: 'deepak.v@bits-p.ac.in',
    phone: '+91 98450 88990',
    registrationDate: '2026-10-18',
    status: 'Confirmed'
  }
];

export const INITIAL_EDITORS = [
  {
    id: 'ed-1',
    festId: 'fest-ragam-27',
    email: 'priya.nair@nitc.ac.in',
    name: 'Priya Nair',
    role: 'Editor',
    status: 'Active',
    invitedAt: '2026-09-20'
  },
  {
    id: 'ed-2',
    festId: 'fest-ragam-27',
    email: 'ashwin.tech@nitc.ac.in',
    name: 'Ashwin Kumar',
    role: 'Editor',
    status: 'Invited',
    invitedAt: '2026-10-01'
  },
  {
    id: 'ed-3',
    festId: 'fest-tathva-26',
    email: 'techleads@tathva.org',
    name: 'Tathva Event Coordinators',
    role: 'Editor',
    status: 'Active',
    invitedAt: '2026-10-05'
  }
];

// Helper to load or persist mock state in localStorage
const STORAGE_KEYS = {
  FESTS: 'nitic_mock_fests',
  STANDALONE_EVENTS: 'nitic_mock_standalone_events',
  CHILD_EVENTS: 'nitic_mock_child_events',
  TICKETS: 'nitic_mock_tickets',
  ORDERS: 'nitic_mock_orders',
  ATTENDEES: 'nitic_mock_attendees',
  EDITORS: 'nitic_mock_editors',
  USERS: 'nitic_mock_users'
};

function getStoredOrInitial(key, fallback) {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
}

function setStored(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error('LocalStorage error:', err);
  }
}

// In-memory / localStorage state
let festsState = getStoredOrInitial(STORAGE_KEYS.FESTS, INITIAL_FESTS);
let standaloneEventsState = getStoredOrInitial(STORAGE_KEYS.STANDALONE_EVENTS, INITIAL_STANDALONE_EVENTS);
let childEventsState = getStoredOrInitial(STORAGE_KEYS.CHILD_EVENTS, INITIAL_CHILD_EVENTS);
let ticketsState = getStoredOrInitial(STORAGE_KEYS.TICKETS, INITIAL_TICKETS);
let ordersState = getStoredOrInitial(STORAGE_KEYS.ORDERS, INITIAL_ORDERS);
let attendeesState = getStoredOrInitial(STORAGE_KEYS.ATTENDEES, INITIAL_ATTENDEES);
let editorsState = getStoredOrInitial(STORAGE_KEYS.EDITORS, INITIAL_EDITORS);
let usersState = INITIAL_USERS;
setStored(STORAGE_KEYS.USERS, usersState);

// Ensure Dhanak '26 external fest and child events exist
if (!festsState.find((f) => f.id === 'fest-dhanak-26')) {
  festsState = [...festsState, ...INITIAL_FESTS.filter((f) => f.id === 'fest-dhanak-26')];
  setStored(STORAGE_KEYS.FESTS, festsState);
}
if (!childEventsState.find((e) => e.festId === 'fest-dhanak-26')) {
  childEventsState = [...childEventsState, ...INITIAL_CHILD_EVENTS.filter((e) => e.festId === 'fest-dhanak-26')];
  setStored(STORAGE_KEYS.CHILD_EVENTS, childEventsState);
}

// Backfill category/registrationStartAt/registrationEndAt/registrationFields/status on stale localStorage snapshots for seeded events
const initialStandaloneById = new Map(INITIAL_STANDALONE_EVENTS.map((e) => [e.id, e]));
let standaloneMigrated = false;
standaloneEventsState = standaloneEventsState.map((e) => {
  const initial = initialStandaloneById.get(e.id);
  if (
    initial &&
    (e.registrationStartAt === undefined ||
      e.category === undefined ||
      e.registrationEndAt === undefined ||
      e.registrationFields === undefined)
  ) {
    standaloneMigrated = true;
    return {
      ...e,
      category: e.category ?? initial.category,
      registrationStartAt: e.registrationStartAt ?? initial.registrationStartAt,
      registrationEndAt: e.registrationEndAt ?? initial.registrationEndAt,
      status: e.status ?? initial.status,
      registrationFields: e.registrationFields ?? initial.registrationFields
    };
  }
  return e;
});
if (standaloneMigrated) {
  setStored(STORAGE_KEYS.STANDALONE_EVENTS, standaloneEventsState);
}

const initialChildById = new Map(INITIAL_CHILD_EVENTS.map((e) => [e.id, e]));
let childMigrated = false;
childEventsState = childEventsState.map((e) => {
  const initial = initialChildById.get(e.id);
  if (
    (initial &&
      (e.registrationStartAt === undefined ||
        e.registrationFields === undefined ||
        e.category === undefined)) ||
    'club' in e
  ) {
    childMigrated = true;
    const rest = { ...e };
    delete rest.club;
    return {
      ...rest,
      category: rest.category && initial?.category ? initial.category : rest.category ?? initial?.category,
      registrationStartAt: rest.registrationStartAt ?? initial?.registrationStartAt,
      status: rest.status ?? initial?.status,
      registrationFields: rest.registrationFields ?? initial?.registrationFields ?? []
    };
  }
  return e;
});
if (childMigrated) {
  setStored(STORAGE_KEYS.CHILD_EVENTS, childEventsState);
}

export const mockDb = {
  // Users
  getUsers: () => [...usersState],
  getUserById: (id) => usersState.find((u) => u.id === id),

  // Fests
  getFests: () => [...festsState],
  getFestsByOwner: (ownerId) => festsState.filter((f) => f.ownerId === ownerId || (!f.ownerId && ownerId === 'user-admin-1')),
  getEditorFestsForUser: (userId) => {
    const user = usersState.find((u) => u.id === userId);
    const editorFestIds = user?.editorFests || [];
    // Strictly ONLY fests where user is invited as editor AND user is NOT the owner/admin
    return festsState.filter((f) => editorFestIds.includes(f.id) && f.ownerId !== userId);
  },
  getFestById: (id) => {
    if (!id) return festsState[0];
    return (
      festsState.find((f) => f.id === id || (id === 'fest-1' && f.id === 'fest-ragam-27') || (id === 'fest-2' && f.id === 'fest-tathva-26')) ||
      festsState[0]
    );
  },
  createFest: (data) => {
    const newFest = {
      id: `fest-${Date.now()}`,
      metrics: { totalRevenue: 0, totalTicketsSold: 0, totalOrders: 0, totalAttendees: 0, eventsCount: 0 },
      bankDetails: {
        accountHolder: `${data.name} Organizing Committee`,
        accountNumber: '••••••••0000',
        bankName: 'HDFC Bank',
        ifscCode: 'HDFC0001245',
        branch: 'Campus Branch'
      },
      ...data
    };
    festsState = [newFest, ...festsState];
    setStored(STORAGE_KEYS.FESTS, festsState);
    return newFest;
  },
  updateFest: (id, updates) => {
    festsState = festsState.map((f) => (f.id === id ? { ...f, ...updates } : f));
    setStored(STORAGE_KEYS.FESTS, festsState);
    return festsState.find((f) => f.id === id);
  },
  deleteFest: (id) => {
    festsState = festsState.filter((f) => f.id !== id);
    childEventsState = childEventsState.filter((e) => e.festId !== id);
    setStored(STORAGE_KEYS.FESTS, festsState);
    setStored(STORAGE_KEYS.CHILD_EVENTS, childEventsState);
    return true;
  },

  // Standalone Events
  getStandaloneEvents: () => [...standaloneEventsState],
  getStandaloneEventById: (id) => {
    if (!id) return standaloneEventsState[0];
    return (
      standaloneEventsState.find((e) => e.id === id || (id === 'event-1' && e.id === 'event-ai-bootcamp') || (id === 'event-2' && e.id === 'event-hack-summit')) ||
      standaloneEventsState[0]
    );
  },
  createStandaloneEvent: (data) => {
    const newEvent = {
      id: `event-${Date.now()}`,
      metrics: { totalRevenue: 0, totalTicketsSold: 0, totalOrders: 0, totalAttendees: 0 },
      status: EVENT_STATUS.DRAFT,
      bankDetails: {
        accountHolder: `${data.name} Committee`,
        accountNumber: '••••••••0000',
        bankName: 'State Bank of India',
        ifscCode: 'SBIN0008543',
        branch: 'Campus Branch'
      },
      ...data
    };
    standaloneEventsState = [newEvent, ...standaloneEventsState];
    setStored(STORAGE_KEYS.STANDALONE_EVENTS, standaloneEventsState);
    return newEvent;
  },
  updateStandaloneEvent: (id, updates) => {
    standaloneEventsState = standaloneEventsState.map((e) => (e.id === id ? { ...e, ...updates } : e));
    setStored(STORAGE_KEYS.STANDALONE_EVENTS, standaloneEventsState);
    return standaloneEventsState.find((e) => e.id === id);
  },
  deleteStandaloneEvent: (id) => {
    standaloneEventsState = standaloneEventsState.filter((e) => e.id !== id);
    setStored(STORAGE_KEYS.STANDALONE_EVENTS, standaloneEventsState);
    return true;
  },

  // Fest Child Events
  getChildEvents: (festId) => (festId ? childEventsState.filter((e) => e.festId === festId) : [...childEventsState]),
  getChildEventById: (id) => {
    if (!id) return childEventsState[0];
    return (
      childEventsState.find((e) => e.id === id || (id === 'event-1' && e.id === 'ev-ragam-pronight') || (id === 'event-2' && e.id === 'ev-ragam-battlebands')) ||
      childEventsState[0]
    );
  },
  createChildEvent: (festId, data) => {
    const newEvent = {
      id: `ev-${Date.now()}`,
      festId,
      metrics: { ticketsSold: 0, capacity: data.capacity || 100, revenue: 0, ordersCount: 0, attendeesCount: 0 },
      status: EVENT_STATUS.DRAFT,
      ...data
    };
    childEventsState = [newEvent, ...childEventsState];
    // update fest event count
    festsState = festsState.map((f) =>
      f.id === festId
        ? {
            ...f,
            metrics: {
              ...f.metrics,
              eventsCount: (f.metrics?.eventsCount || 0) + 1
            }
          }
        : f
    );
    setStored(STORAGE_KEYS.CHILD_EVENTS, childEventsState);
    setStored(STORAGE_KEYS.FESTS, festsState);
    return newEvent;
  },
  updateChildEvent: (id, updates) => {
    childEventsState = childEventsState.map((e) => (e.id === id ? { ...e, ...updates } : e));
    setStored(STORAGE_KEYS.CHILD_EVENTS, childEventsState);
    return childEventsState.find((e) => e.id === id);
  },
  deleteChildEvent: (id) => {
    const event = childEventsState.find((e) => e.id === id);
    if (event) {
      festsState = festsState.map((f) =>
        f.id === event.festId
          ? {
              ...f,
              metrics: {
                ...f.metrics,
                eventsCount: Math.max(0, (f.metrics?.eventsCount || 1) - 1)
              }
            }
          : f
      );
      setStored(STORAGE_KEYS.FESTS, festsState);
    }
    childEventsState = childEventsState.filter((e) => e.id !== id);
    setStored(STORAGE_KEYS.CHILD_EVENTS, childEventsState);
    return true;
  },

  // Tickets
  getTicketsByEventId: (eventId) => ticketsState.filter((t) => t.eventId === eventId),
  createTicket: (data) => {
    const newTicket = { id: `tkt-${Date.now()}`, sold: 0, status: 'Active', ...data };
    ticketsState = [...ticketsState, newTicket];
    setStored(STORAGE_KEYS.TICKETS, ticketsState);
    return newTicket;
  },
  updateTicket: (id, updates) => {
    ticketsState = ticketsState.map((t) => (t.id === id ? { ...t, ...updates } : t));
    setStored(STORAGE_KEYS.TICKETS, ticketsState);
    return ticketsState.find((t) => t.id === id);
  },
  deleteTicket: (id) => {
    ticketsState = ticketsState.filter((t) => t.id !== id);
    setStored(STORAGE_KEYS.TICKETS, ticketsState);
    return true;
  },

  // Orders
  getOrdersByFestId: (festId) => ordersState.filter((o) => o.festId === festId),
  getOrdersByEventId: (eventId) => ordersState.filter((o) => o.eventId === eventId),

  // Attendees
  getAttendeesByFestId: (festId) => attendeesState.filter((a) => a.festId === festId),
  getAttendeesByEventId: (eventId) => attendeesState.filter((a) => a.eventId === eventId),

  // Editors
  getEditorsByFestId: (festId) => editorsState.filter((ed) => ed.festId === festId),
  inviteEditor: (festId, email, name = '') => {
    const newEditor = {
      id: `ed-${Date.now()}`,
      festId,
      email,
      name: name || email.split('@')[0],
      role: 'Editor',
      status: 'Invited',
      invitedAt: new Date().toISOString().split('T')[0]
    };
    editorsState = [...editorsState, newEditor];
    setStored(STORAGE_KEYS.EDITORS, editorsState);
    return newEditor;
  },
  removeEditor: (editorId) => {
    editorsState = editorsState.filter((ed) => ed.id !== editorId);
    setStored(STORAGE_KEYS.EDITORS, editorsState);
    return true;
  },
  toggleCheckIn: (attendeeId) => {
    return attendeesState.find((a) => a.id === attendeeId);
  },
  // Friendly aliases for cross-component consistency
  getChildEventsByFest: (festId) => mockDb.getChildEvents(festId),
  getOrdersByFest: (festId) => mockDb.getOrdersByFestId(festId),
  getOrdersByEvent: (eventId) => mockDb.getOrdersByEventId(eventId),
  getAttendeesByFest: (festId) => mockDb.getAttendeesByFestId(festId),
  getAttendeesByEvent: (eventId) => mockDb.getAttendeesByEventId(eventId),
  getTicketsByEvent: (eventId) => mockDb.getTicketsByEventId(eventId),
  getEditorsByFest: (festId) => mockDb.getEditorsByFestId(festId),
  addEditorToFest: (festId, data) => mockDb.inviteEditor(festId, data.email, data.name),
  removeEditorFromFest: (festId, editorId) => mockDb.removeEditor(editorId),
  leaveFestAsEditor: (userId, festId) => {
    // Revoke fest access from the editor user
    usersState = usersState.map((u) =>
      u.id === userId
        ? {
            ...u,
            editorFests: (u.editorFests || []).filter((f) => f !== festId)
          }
        : u
    );
    // Also remove from editorsState matching user's email if any
    const user = usersState.find((u) => u.id === userId);
    if (user) {
      editorsState = editorsState.filter((ed) => !(ed.festId === festId && ed.email === user.email));
    }
    setStored(STORAGE_KEYS.USERS, usersState);
    setStored(STORAGE_KEYS.EDITORS, editorsState);
    return true;
  },

  // Reset to original mock data
  resetAll: () => {
    festsState = INITIAL_FESTS;
    standaloneEventsState = INITIAL_STANDALONE_EVENTS;
    childEventsState = INITIAL_CHILD_EVENTS;
    ticketsState = INITIAL_TICKETS;
    ordersState = INITIAL_ORDERS;
    attendeesState = INITIAL_ATTENDEES;
    editorsState = INITIAL_EDITORS;
    usersState = INITIAL_USERS;
    localStorage.removeItem(STORAGE_KEYS.FESTS);
    localStorage.removeItem(STORAGE_KEYS.STANDALONE_EVENTS);
    localStorage.removeItem(STORAGE_KEYS.CHILD_EVENTS);
    localStorage.removeItem(STORAGE_KEYS.TICKETS);
    localStorage.removeItem(STORAGE_KEYS.ORDERS);
    localStorage.removeItem(STORAGE_KEYS.ATTENDEES);
    localStorage.removeItem(STORAGE_KEYS.EDITORS);
    localStorage.removeItem(STORAGE_KEYS.USERS);
  }
};
