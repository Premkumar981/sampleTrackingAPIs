const jwt = require('jsonwebtoken');
const prisma = require('../db');

const protect = async (req, res, next) => {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // Dynamically attach agent to the request object
            req.agent = await prisma.agent.findUnique({
                where: { id: decoded.id },
                select: { id: true, email: true },
            });

            if (!req.agent) {
                return res.status(401).json({ message: 'Not authorized, agent not found' });
            }
            next();
        } catch (error) {
            res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }
    if (!token) {
        res.status(401).json({ message: 'Not authorized, no token' });
    }
};

module.exports = { protect };