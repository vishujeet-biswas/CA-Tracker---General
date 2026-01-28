/**
 * storage.js
 * Centralized data management for CA Study Tracker.
 * Handles localStorage operations for Papers, Topics/Chapters, and Progress.
 */

const CA_STORAGE_KEY = 'caStudyTrackerData';
const CA_REVISION_KEY = 'caRevisionData'; // Keeping revision separate but managed if needed
const EVENT_DATA_CHANGED = 'trackerDataChanged';

const DEFAULT_DATA = {
    p1: { name: "Paper 1: Financial Reporting", chapters: [{ id: 'p1-c1', name: 'Conceptual Framework', weight: 3.125 }, { id: 'p1-c2', name: 'Ind AS 1, 34, 7 (Presentation)', weight: 3.125 }, { id: 'p1-c3', name: 'Ind AS 8, 10, 113 (Measurement)', weight: 3.125 }, { id: 'p1-c4', name: 'Schedule III of Companies Act', weight: 3.125 }, { id: 'p1-c5', name: 'Ind AS 115: Revenue', weight: 7 }, { id: 'p1-c6', name: 'Ind AS 2, 16, 23, 36, 38, 40, 105 (Assets)', weight: 7 }, { id: 'p1-c7', name: 'Ind AS 116: Leases', weight: 7 }, { id: 'p1-c8', name: 'Ind AS 19: Employee Benefits', weight: 7 }, { id: 'p1-c9', name: 'Ind AS 37: Provisions, Contingent Liabilities/Assets', weight: 7 }, { id: 'p1-c10', name: 'Ind AS 12, 21 (Taxes & Forex)', weight: 6.67 }, { id: 'p1-c11', name: 'Ind AS 24, 33, 108 (Disclosures)', weight: 6.67 }, { id: 'p1-c12', name: 'Ind AS 20, 102, 41 (Other)', weight: 6.67 }, { id: 'p1-c13', name: 'Financial Instruments (Ind AS 32, 109, 107)', weight: 7.5 }, { id: 'p1-c14', name: 'Business Combinations (Ind AS 103)', weight: 7.5 }, { id: 'p1-c15', name: 'Consolidation (Ind AS 110, 111, 27, 28, 112)', weight: 7.5 }, { id: 'p1-c16', name: 'First-time Adoption (Ind AS 101) & Analysis of FS', weight: 7.5 }] },
    p2: { name: "Paper 2: AFM", chapters: [{ id: 'p2-c1', name: 'Financial Policy and Corporate Strategy', weight: 5 }, { id: 'p2-c2', name: 'Risk Management', weight: 5 }, { id: 'p2-c3', name: 'Advanced Capital Budgeting Decisions', weight: 5 }, { id: 'p2-c4', name: 'Security Analysis', weight: 13.33 }, { id: 'p2-c5', name: 'Security Valuation', weight: 13.33 }, { id: 'p2-c6', name: 'Portfolio Management', weight: 13.34 }, { id: 'p2-c7', name: 'Securitization', weight: 6.25 }, { id: 'p2-c8', name: 'Mutual Funds', weight: 6.25 }, { id: 'p2-c9', name: 'Derivatives Analysis and Valuation', weight: 6.25 }, { id: 'p2-c10', name: 'Foreign Exchange Exposure and Risk Management', weight: 6.25 }, { id: 'p2-c11', name: 'International Financial Management', weight: 4 }, { id: 'p2-c12', name: 'Interest Rate Risk Management', weight: 4 }, { id: 'p2-c13', name: 'Business Valuation', weight: 4 }, { id: 'p2-c14', name: 'Mergers, Acquisitions and Corporate Restructuring', weight: 4 }, { id: 'p2-c15', name: 'Startup Finance', weight: 4 }] },
    p3: { name: "Paper 3: Audit", chapters: [{ id: 'p3-c1', name: 'Quality Control (SQC 1, SA 220)', weight: 10 }, { id: 'p3-c2', name: 'General Auditing Principles & Responsibilities', weight: 10 }, { id: 'p3-c3', name: 'Audit Planning, Strategy, and Execution', weight: 10 }, { id: 'p3-c4', name: 'Materiality, Risk Assessment and Internal Control', weight: 10 }, { id: 'p3-c5', name: 'Audit Evidence', weight: 10 }, { id: 'p3-c6', name: 'Audit of Group Entities', weight: 6.25 }, { id: 'p3-c7', name: 'Specialised Areas (Banks, Insurance, PSUs)', weight: 6.25 }, { id: 'p3-c8', name: 'Digital Auditing and Assurance', weight: 6.25 }, { id: 'p3-c9', name: 'Audit-related and Assurance Services', weight: 6.25 }, { id: 'p3-c10', name: 'Professional Ethics and Liabilities of Auditors', weight: 25 }] },
    p4: { name: "Paper 4: DT & Intl Tax", chapters: [{ id: 'p4-c1', name: 'Taxation of Entities & Business Reorganisation', weight: 57.5 }, { id: 'p4-c3', name: 'Tax Administration and Appellate Mechanism', weight: 12.5 }, { id: 'p4-c5', name: 'Transfer Pricing & DTAA', weight: 15 }, { id: 'p4-c7', name: 'Model Tax Conventions & BEPS', weight: 15 }] },
    p5: { name: "Paper 5: IDT", chapters: [{ id: 'p5-c1', name: 'Goods and Services Tax (GST)', weight: 75 }, { id: 'p5-c2', name: 'Customs & Foreign Trade Policy (FTP)', weight: 25 }] },
    p6: { name: "Paper 6: IBS", chapters: [{ id: 'p6-c1', name: 'Case Studies: Financial Reporting', weight: 20 }, { id: 'p6-c2', name: 'Case Studies: AFM', weight: 20 }, { id: 'p6-c3', name: 'Case Studies: Auditing', weight: 20 }, { id: 'p6-c4', name: 'Case Studies: Tax Laws', weight: 20 }, { id: 'p6-c5', name: 'Case Studies: Corp Law & SCM', weight: 20 }] }
};

const StudyStore = {
    data: null,

    init() {
        const stored = localStorage.getItem(CA_STORAGE_KEY);
        if (stored) {
            try {
                this.data = JSON.parse(stored);
            } catch (e) {
                console.error("Failed to parse stored data, resetting.", e);
                this.data = JSON.parse(JSON.stringify(DEFAULT_DATA));
            }
        } else {
            this.data = JSON.parse(JSON.stringify(DEFAULT_DATA));
            this.save();
        }
        return this.data;
    },

    getData() {
        if (!this.data) this.init();
        return this.data;
    },

    save() {
        localStorage.setItem(CA_STORAGE_KEY, JSON.stringify(this.data));
        window.dispatchEvent(new Event(EVENT_DATA_CHANGED));
    },

    // --- Write Operations ---

    addPaper(name) {
        if (!name) return;
        const id = 'custom_' + Date.now();
        this.data[id] = {
            name: name,
            chapters: []
        };
        this.save();
        return id;
    },

    deletePaper(paperId) {
        if (this.data[paperId]) {
            // Cleanup individual chapter statuses from localStorage to keep it clean
            // (Status is stored as key=chapterId, value='Completed')
            const chapters = this.data[paperId].chapters || [];
            chapters.forEach(ch => {
                localStorage.removeItem(ch.id);
            });

            delete this.data[paperId];
            this.save();
        }
    },

    addChapter(paperId, chapterName) {
        if (this.data[paperId] && chapterName) {
            const newChapterId = paperId + '_c_' + Date.now();
            // Using array push
            if (!this.data[paperId].chapters) this.data[paperId].chapters = [];

            this.data[paperId].chapters.push({
                id: newChapterId,
                name: chapterName
                // No weight for custom chapters by default (count-based)
            });
            this.save();
        }
    },

    deleteChapter(paperId, chapterId) {
        if (this.data[paperId]) {
            this.data[paperId].chapters = this.data[paperId].chapters.filter(ch => ch.id !== chapterId);
            localStorage.removeItem(chapterId); // Clear status
            this.save();
        }
    },

    updateStatus(chapterId, status) {
        if (status === 'Not Started' || !status) {
            localStorage.removeItem(chapterId);
        } else {
            localStorage.setItem(chapterId, status);
        }
        // Dispatch event because status is stored outside the main JSON blob but affects progress
        window.dispatchEvent(new Event(EVENT_DATA_CHANGED));
    },

    getStatus(chapterId) {
        return localStorage.getItem(chapterId) || 'Not Started';
    },

    // --- Calculations ---

    getPaperProgress(paperId) {
        const paper = this.data[paperId];
        if (!paper || !paper.chapters || paper.chapters.length === 0) return 0;

        const chapters = paper.chapters;
        // Check if ALL chapters have weights
        const useWeights = chapters.every(ch => typeof ch.weight === 'number');

        if (useWeights) {
            let completedWeight = 0;
            chapters.forEach(ch => {
                if (localStorage.getItem(ch.id) === 'Completed') {
                    completedWeight += ch.weight;
                }
            });
            return Math.min(Math.round(completedWeight), 100);
        } else {
            // Count Based
            const completedCount = chapters.filter(ch => localStorage.getItem(ch.id) === 'Completed').length;
            return Math.round((completedCount / chapters.length) * 100);
        }
    },

    getOverallProgress() {
        if (!this.data) this.init();
        let totalProgressSum = 0;
        let paperCount = 0;

        for (const paperId in this.data) {
            const progress = this.getPaperProgress(paperId);
            totalProgressSum += progress;
            paperCount++;
        }

        return paperCount === 0 ? 0 : Math.round(totalProgressSum / paperCount);
    }
};

// Initialize immediately so data is ready
StudyStore.init();
