const prisma = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const registerAgent = async (req, res) => {
    const { email, password, name } = req.body;
    if (!email || !password || !name) {
        return res.status(400).json({ message: 'All fields are required' });
    }
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const agent = await prisma.agent.create({
            data: { email, name, password: hashedPassword },
        });
        res.status(201).json({ message: 'Agent registered successfully', agentId: agent.id });
    } catch (error) {
        res.status(500).json({ message: 'Error registering agent', error });
    }
};

const loginAgent = async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }
    try {
        const agent = await prisma.agent.findUnique({ where: { email } });
        if (!agent) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const isPasswordValid = await bcrypt.compare(password, agent.password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign({ id: agent.id }, process.env.JWT_SECRET, {
            expiresIn: '24h',
        });

        res.status(200).json({ message: 'Login successful', token });
    } catch (error) {
        res.status(500).json({ message: 'Error logging in', error });
    }
};

module.exports = { registerAgent, loginAgent };