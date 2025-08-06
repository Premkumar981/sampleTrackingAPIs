const prisma = require('../db');

// 1. Add New Sample
const addSample = async (req, res) => {
    const { patientName, sampleType, hospitalId, agentId } = req.body;
    if (!patientName || !sampleType || !hospitalId || !agentId) {
        return res.status(400).json({ message: 'Missing required fields' });
    }
    try {
        const sample = await prisma.sample.create({
            data: { patientName, sampleType, hospitalId, agentId },
        });
        res.status(201).json(sample);
    } catch (error) {
        res.status(500).json({ message: 'Failed to add sample', error });
    }
};

// 2. Mark Sample Collected
const markSampleCollected = async (req, res) => {
    const { id } = req.params;
    const agentId = req.agent.id; // From `protect` middleware
    try {
        const sample = await prisma.sample.findFirst({ where: { id, agentId } });
        if (!sample) {
            return res.status(404).json({ message: 'Sample not found or not assigned to this agent' });
        }
        const updatedSample = await prisma.sample.update({
            where: { id },
            data: { status: 'COLLECTED', collectionTime: new Date() },
        });
        res.status(200).json(updatedSample);
    } catch (error) {
        res.status(500).json({ message: 'Failed to update sample status', error });
    }
};

// 3. Fetch Samples for an Agent
const getAgentSamples = async (req, res) => {
    const agentId = req.agent.id;
    try {
        const samples = await prisma.sample.findMany({
            where: { agentId, status: 'PENDING_PICKUP' },
            include: { hospital: { select: { name: true, address: true } } },
            orderBy: { createdAt: 'asc' },
        });
        res.status(200).json(samples);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch samples', error });
    }
};

// Add this to the bottom of src/controllers/sample.controller.js

const reportDelay = async (req, res) => {
    const { id } = req.params;
    const { reason } = req.body;
    const agentId = req.agent.id;

    if (!reason) {
        return res.status(400).json({ message: 'A reason for the delay is required' });
    }

    try {
        const sample = await prisma.sample.findFirst({ where: { id, agentId } });
        if (!sample) {
            return res.status(404).json({ message: 'Sample not found or not assigned to this agent' });
        }
        const delayedSample = await prisma.sample.update({
            where: { id },
            data: { isDelayed: true, delayReason: reason },
        });
        res.status(200).json({ message: 'Delay reported successfully', sample: delayedSample });
    } catch (error) {
        res.status(500).json({ message: 'Failed to report delay', error });
    }
};

// Make sure to add it to the exports at the bottom of the file
module.exports = { addSample, markSampleCollected, getAgentSamples, reportDelay };