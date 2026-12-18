
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const Event = require('./models/Event');
const User = require('./models/User');

// Generate future event dates dynamically
const addDays = (days) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    date.setHours(10, 0, 0, 0);
    return date;
};

// Dummy event data
const sampleEvents = [
    {
        title: 'TechNova 2027',
        description: 'A technology conference featuring AI, cloud computing, cybersecurity and software development.',
        date: addDays(20),
        location: 'New Delhi',
        category: 'Technology',
        totalSeats: 300,
        availableSeats: 300,
        ticketPrice: 799,
        imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87'
    },
    {
        title: 'Startup Launchpad',
        description: 'Meet startup founders, investors and entrepreneurs. Explore business ideas and networking opportunities.',
        date: addDays(28),
        location: 'Bengaluru',
        category: 'Business',
        totalSeats: 180,
        availableSeats: 180,
        ticketPrice: 499,
        imageUrl: 'https://images.unsplash.com/photo-1556761175-b413da4baf72'
    },
    {
        title: 'Indie Music Evening',
        description: 'Enjoy live performances from emerging independent artists in an exciting open-air music festival.',
        date: addDays(35),
        location: 'Gurugram',
        category: 'Music',
        totalSeats: 500,
        availableSeats: 500,
        ticketPrice: 999,
        imageUrl: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a'
    },
    {
        title: 'Design Thinking Workshop',
        description: 'A hands-on workshop covering user research, brainstorming, prototyping and design thinking.',
        date: addDays(42),
        location: 'Chandigarh',
        category: 'Workshop',
        totalSeats: 60,
        availableSeats: 60,
        ticketPrice: 299,
        imageUrl: 'https://images.unsplash.com/photo-1552664730-d307ca884978'
    },
    {
        title: 'AI & Machine Learning Summit',
        description: 'Explore generative AI, machine learning applications and the future of artificial intelligence.',
        date: addDays(50),
        location: 'Hyderabad',
        category: 'Technology',
        totalSeats: 250,
        availableSeats: 250,
        ticketPrice: 1299,
        imageUrl: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e'
    },
    {
        title: 'Campus Career Connect',
        description: 'A career development event featuring resume reviews, mock interviews and recruiter networking.',
        date: addDays(57),
        location: 'Kurukshetra',
        category: 'Career',
        totalSeats: 200,
        availableSeats: 200,
        ticketPrice: 0,
        imageUrl: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902'
    },
    {
        title: 'Marathon for a Cause',
        description: 'Participate in an exciting community marathon with 5K and 10K running categories.',
        date: addDays(65),
        location: 'Jaipur',
        category: 'Sports',
        totalSeats: 400,
        availableSeats: 400,
        ticketPrice: 199,
        imageUrl: 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5'
    },
    {
        title: 'Photography Walk',
        description: 'Learn photography, composition and visual storytelling through a guided city photography walk.',
        date: addDays(72),
        location: 'Mumbai',
        category: 'Arts',
        totalSeats: 40,
        availableSeats: 40,
        ticketPrice: 349,
        imageUrl: 'https://images.unsplash.com/photo-1452587925148-ce544e77e70d'
    },
    {
        title: 'Food & Culture Festival',
        description: 'Experience regional cuisines, food stalls, cultural performances and local food businesses.',
        date: addDays(80),
        location: 'Pune',
        category: 'Food',
        totalSeats: 600,
        availableSeats: 600,
        ticketPrice: 149,
        imageUrl: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1'
    },
    {
        title: 'Product Management Masterclass',
        description: 'Learn product discovery, prioritisation, roadmaps, metrics and product development strategies.',
        date: addDays(90),
        location: 'Noida',
        category: 'Workshop',
        totalSeats: 100,
        availableSeats: 100,
        ticketPrice: 599,
        imageUrl: 'https://images.unsplash.com/photo-1552664730-d307ca884978'
    }
];

// Seed database
const seedEvents = async () => {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error('MONGO_URI not found in .env');
        }

        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Find an existing admin or user
        const creator = await User.findOne({ role: 'admin' })
            || await User.findOne();

        if (!creator) {
            throw new Error('Register a user before running seed.js');
        }

        // Insert events without creating duplicates
        const operations = sampleEvents.map(event => ({
            updateOne: {
                filter: {
                    title: event.title,
                    createdBy: creator._id
                },
                update: {
                    $setOnInsert: {
                        ...event,
                        createdBy: creator._id
                    }
                },
                upsert: true
            }
        }));

        const result = await Event.bulkWrite(operations);

        console.log('\nEvent seeding completed!');
        console.log(`Inserted: ${result.upsertedCount}`);
        console.log(`Already existed: ${result.matchedCount}`);

    } catch (error) {
        console.error('Seeding failed:', error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
        console.log('MongoDB connection closed');
    }
};

seedEvents();
