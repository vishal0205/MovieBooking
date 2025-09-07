const mongoose = require('mongoose');
const Movie = require('../models/Movie');
require('dotenv').config();

const sampleMovies = [
    {
        title: "Interstellar",
        description: "A team of explorers travel through a wormhole in space to ensure humanity's survival.",
        genres: ["Adventure", "Drama", "Sci-Fi"],
        director: "Christopher Nolan",
        cast: ["Matthew McConaughey", "Anne Hathaway", "Jessica Chastain"],
        duration: 169,
        rating: "U/A",
        releaseDate: new Date("2014-11-07"),
        language: "English",
        poster: "https://image.tmdb.org/t/p/w300_and_h450_bestv2/rAiYTfKGqDCRIIqo664sY9XZIvQ.jpg",
        trailer: "https://www.youtube.com/watch?v=zSWdZVtXT7E",
        price: 200
    },
    {
        title: "The Dark Knight",
        description: "Batman faces the Joker who wreaks havoc and chaos on Gotham City.",
        genres: ["Action", "Crime", "Drama"],
        director: "Christopher Nolan",
        cast: ["Christian Bale", "Heath Ledger", "Aaron Eckhart"],
        duration: 152,
        rating: "U/A",
        releaseDate: new Date("2008-07-18"),
        language: "English",
        poster: "https://image.tmdb.org/t/p/w300_and_h450_bestv2/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
        trailer: "https://www.youtube.com/watch?v=EXeTwQWrcwY",
        price: 180
    },
    {
        title: "Inception",
        description: "A thief who steals corporate secrets through the use of dream-sharing technology.",
        genres: ["Action", "Adventure", "Sci-Fi"],
        director: "Christopher Nolan",
        cast: ["Leonardo DiCaprio", "Joseph Gordon-Levitt", "Ellen Page"],
        duration: 148,
        rating: "U/A",
        releaseDate: new Date("2010-07-16"),
        language: "English",
        poster: "https://image.tmdb.org/t/p/w300_and_h450_bestv2/8s4h9friP6Ci3adRGahHARVd76E.jpg",
        trailer: "https://www.youtube.com/watch?v=YoHD9XEInc0",
        price: 210
    }
];

async function seedMovies() {
    try {
        await mongoose.connect(process.env.DATABASE_URL, {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });

        console.log('Connected to MongoDB for seeding...');

        // Clear existing movies first (optional)
        await Movie.deleteMany({});
        console.log('Cleared existing movies.');

        // Insert sample movies
        await Movie.insertMany(sampleMovies);
        console.log('Sample movies inserted.');

        process.exit(0);
    } catch (error) {
        console.error('Error seeding movies:', error);
        process.exit(1);
    }
}

seedMovies();
