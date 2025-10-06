const { createClient } = require('redis');
//require('dotenv').config();


const redisClient = createClient({
    username: 'default',
    password: process.env.REDIS_PASS,
    socket: {
        host: 'redis-17617.c93.us-east-1-3.ec2.redns.redis-cloud.com',
        port: 17617
    }
});

module.exports = redisClient;