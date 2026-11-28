import imageKit from "../config/imagekit.js";
import Resume from "../models/resume.js";
import fs from 'fs';

export const createResume = async (req, res) => {
    try {
        const userId = req.userId;
        const { title } = req.body;

        const newResume = await Resume.create({ userId, title });
        return res.status(201).json({ message: 'Resume created successfully', resume: newResume });
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
};

export const deleteResume = async (req, res) => {
    try {
        const userId = req.userId;
        const { resumeId } = req.params;

        const deletedResume = await Resume.findOneAndDelete({ userId, _id: resumeId });
        if (!deletedResume) {
            return res.status(404).json({ message: 'Resume not found' });
        }

        return res.status(200).json({ message: 'Resume deleted successfully' });
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
};

export const getPublicResumeById = async (req, res) => {
    try {
        const { resumeId } = req.params;
        const resume = await Resume.findOne({ public: true, _id: resumeId });
        if (!resume) {
            return res.status(404).json({ message: "Resume not found." });
        }
        return res.status(200).json({ resume });
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
};

export const getResumeById = async (req, res) => {
    try {
        const userId = req.userId;
        const { resumeId } = req.params;

        const resume = await Resume.findOne({ userId, _id: resumeId }).select('-__v -createdAt -updatedAt');
        if (!resume) {
            return res.status(404).json({ message: 'Resume not found' });
        }

        return res.status(200).json({ resume });
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
};

export const updateResume = async (req, res) => {
    try {
        const userId = req.userId;
        const { resumeId, resumeData, removeBackground } = req.body;
        const image = req.file;

        let resumeDataCopy = !resumeData
    ? {}
    : typeof resumeData === 'string'
    ? JSON.parse(resumeData)
    : { ...resumeData };

        if (image) {
            const imageBufferData = fs.createReadStream(image.path);
            const shouldRemoveBg = removeBackground === true || removeBackground === 'true';

            const response = await imageKit.files.upload({
                file: imageBufferData,
                fileName: image.originalname || 'resume.png',
                folder: 'user-resumes',
                transformation: {
                    pre: 'w-300,h-300,fo-face,z-0.75' + (shouldRemoveBg ? ',e-bgremove' : '')
                }
            });

            fs.unlinkSync(image.path); // Clean up local temp file

            resumeDataCopy.personal_info = resumeDataCopy.personal_info || {};
            resumeDataCopy.personal_info.image = response.url;
        }

        const resume = await Resume.findOneAndUpdate(
            { userId, _id: resumeId },
            resumeDataCopy,
            { new: true }
        );

        if (!resume) {
            return res.status(404).json({ message: 'Resume not found' });
        }

        return res.status(200).json({ message: 'Saved successfully', resume });
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
};