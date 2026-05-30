(function () {
    'use strict';

    var STORAGE_KEY = 'premium_portfolio_projects_v1';

    var PROJECT_TYPES = [
        { id: 'website', label: 'Website' },
        { id: 'telegram-bot', label: 'Telegram Bot' },
        { id: 'mobile-app', label: 'Mobile App' },
        { id: 'desktop-app', label: 'Desktop App' },
        { id: 'api-service', label: 'API Service' },
        { id: 'other', label: 'Other' }
    ];

    var DEFAULT_PROJECTS = [
        {
            id: 'smart-logistics-engine',
            title: 'Smart Logistics Engine',
            type: 'website',
            tag: 'Featured',
            description: 'Murakkab logistika jarayonlarini avtomatlashtirish uchun ishlab chiqilgan yuqori samarali backend tizimi.',
            url: 'https://github.com/javlon-toraqulov',
            tech: ['ASP.NET Core', 'Microservices', 'Redis', 'PostgreSQL'],
            featured: true,
            metrics: [
                { value: '50k+', label: 'Transactions/min' },
                { value: '99.9%', label: 'Uptime' }
            ]
        },
        {
            id: 'scalable-ecommerce-api',
            title: 'Scalable E-commerce API',
            type: 'api-service',
            tag: 'E-commerce',
            description: 'Yuqori yuklamali savdo platformasi uchun backend API. Stripe integratsiyasi va real-vaqt inventar boshqaruvi.',
            url: 'https://github.com/javlon-toraqulov',
            tech: ['C#', 'Stripe API', 'WebSockets'],
            featured: false,
            metrics: []
        },
        {
            id: 'secure-banking-core',
            title: 'Secure Banking Core',
            type: 'api-service',
            tag: 'FinTech',
            description: 'ACID muvofiqligidagi bank ledger tizimi. AES-256 shifrlash va ko`p faktorli autentifikatsiya.',
            url: 'https://github.com/javlon-toraqulov',
            tech: ['AES-256', 'JWT', 'EF Core'],
            featured: false,
            metrics: []
        },
        {
            id: 'realtime-analytics-engine',
            title: 'Real-time Analytics Engine',
            type: 'api-service',
            tag: 'Analytics',
            description: 'Kafka asosida tarqatilgan ma`lumotlar qayta ishlash vositasi. IoT oqimlarini bir soniya ichida tahlil qiladi.',
            url: 'https://github.com/javlon-toraqulov',
            tech: ['Kafka', 'Docker', 'Microservices'],
            featured: false,
            metrics: []
        }
    ];

    var memoryProjects = clone(DEFAULT_PROJECTS);

    function clone(value) {
        return JSON.parse(JSON.stringify(value));
    }

    function getStorage() {
        try {
            var testKey = '__portfolio_storage_test__';
            window.localStorage.setItem(testKey, '1');
            window.localStorage.removeItem(testKey);
            return window.localStorage;
        } catch (_error) {
            return null;
        }
    }

    var storage = getStorage();

    function createId() {
        return 'project_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
    }

    function sanitizeString(value) {
        if (typeof value !== 'string') {
            return '';
        }

        return value.trim();
    }

    function normalizeUrl(value) {
        var text = sanitizeString(value);

        if (!text) {
            return '';
        }

        if (/^@/i.test(text)) {
            return 'https://t.me/' + text.slice(1);
        }

        if (/^t\.me\//i.test(text)) {
            return 'https://' + text;
        }

        if (/^https?:\/\//i.test(text)) {
            return text;
        }

        return 'https://' + text;
    }

    function normalizeTech(rawTech) {
        if (!Array.isArray(rawTech)) {
            return [];
        }

        return rawTech
            .map(sanitizeString)
            .filter(function (item) {
                return item.length > 0;
            })
            .slice(0, 8);
    }

    function normalizeMetrics(rawMetrics) {
        if (!Array.isArray(rawMetrics)) {
            return [];
        }

        return rawMetrics
            .map(function (item) {
                var value = sanitizeString(item && item.value);
                var label = sanitizeString(item && item.label);

                if (!value || !label) {
                    return null;
                }

                return {
                    value: value.slice(0, 24),
                    label: label.slice(0, 28)
                };
            })
            .filter(Boolean)
            .slice(0, 2);
    }

    function hasType(type) {
        return PROJECT_TYPES.some(function (item) {
            return item.id === type;
        });
    }

    function getTypeLabel(type) {
        var typeConfig = PROJECT_TYPES.find(function (item) {
            return item.id === type;
        });

        return typeConfig ? typeConfig.label : 'Other';
    }

    function normalizeProject(rawProject, index) {
        var project = rawProject || {};

        var title = sanitizeString(project.title);
        var type = sanitizeString(project.type);

        if (!hasType(type)) {
            type = 'other';
        }

        var normalized = {
            id: sanitizeString(project.id) || createId(),
            title: title || ('Project ' + (index + 1)),
            type: type,
            tag: sanitizeString(project.tag) || getTypeLabel(type),
            description: sanitizeString(project.description),
            url: normalizeUrl(project.url),
            tech: normalizeTech(project.tech),
            featured: Boolean(project.featured),
            metrics: normalizeMetrics(project.metrics)
        };

        return normalized;
    }

    function normalizeProjects(rawProjects) {
        if (!Array.isArray(rawProjects)) {
            return clone(DEFAULT_PROJECTS);
        }

        return rawProjects.map(function (project, index) {
            return normalizeProject(project, index);
        });
    }

    function getProjects() {
        if (!storage) {
            return clone(memoryProjects);
        }

        try {
            var raw = storage.getItem(STORAGE_KEY);

            if (!raw) {
                return clone(DEFAULT_PROJECTS);
            }

            var parsed = JSON.parse(raw);
            return normalizeProjects(parsed);
        } catch (_error) {
            return clone(DEFAULT_PROJECTS);
        }
    }

    function saveProjects(rawProjects) {
        var projects = normalizeProjects(rawProjects);

        if (storage) {
            storage.setItem(STORAGE_KEY, JSON.stringify(projects));
        } else {
            memoryProjects = clone(projects);
        }

        return clone(projects);
    }

    function resetProjects() {
        if (storage) {
            storage.removeItem(STORAGE_KEY);
        }

        memoryProjects = clone(DEFAULT_PROJECTS);
    }

    function exportProjectsToText() {
        return JSON.stringify(getProjects(), null, 2);
    }

    function importProjectsFromText(text) {
        var parsed = JSON.parse(text);

        if (!Array.isArray(parsed)) {
            throw new Error('JSON array bolishi kerak.');
        }

        var saved = saveProjects(parsed);
        return saved.length;
    }

    window.PortfolioProjectStore = {
        STORAGE_KEY: STORAGE_KEY,
        PROJECT_TYPES: clone(PROJECT_TYPES),
        isPersistentStorage: Boolean(storage),
        createId: createId,
        getTypeLabel: getTypeLabel,
        normalizeProject: normalizeProject,
        getProjects: getProjects,
        saveProjects: saveProjects,
        resetProjects: resetProjects,
        getDefaultProjects: function () {
            return clone(DEFAULT_PROJECTS);
        },
        exportProjectsToText: exportProjectsToText,
        importProjectsFromText: importProjectsFromText,
        normalizeUrl: normalizeUrl
    };
})();
