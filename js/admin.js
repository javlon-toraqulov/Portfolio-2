(function () {
    'use strict';

    var store = window.PortfolioProjectStore;

    if (!store) {
        return;
    }

    // Eslatma: bu client-side himoya. Kuchli himoya uchun backend auth ishlating.
    var ADMIN_PASSWORD = 'JavlonAdmin2026';
    var ADMIN_SESSION_KEY = 'premium_portfolio_admin_session_v1';

    var authCard = document.getElementById('authCard');
    var adminPanel = document.getElementById('adminPanel');
    var loginForm = document.getElementById('loginForm');
    var loginMessage = document.getElementById('loginMessage');
    var logoutBtn = document.getElementById('logoutBtn');

    var projectForm = document.getElementById('projectForm');
    var formTitle = document.getElementById('formTitle');
    var formMessage = document.getElementById('formMessage');
    var listMessage = document.getElementById('listMessage');

    var projectIdInput = document.getElementById('projectId');
    var projectTitleInput = document.getElementById('projectTitle');
    var projectTypeInput = document.getElementById('projectType');
    var projectTagInput = document.getElementById('projectTag');
    var projectUrlInput = document.getElementById('projectUrl');
    var projectTechInput = document.getElementById('projectTech');
    var projectDescriptionInput = document.getElementById('projectDescription');
    var projectFeaturedInput = document.getElementById('projectFeatured');

    var metricValue1Input = document.getElementById('metricValue1');
    var metricLabel1Input = document.getElementById('metricLabel1');
    var metricValue2Input = document.getElementById('metricValue2');
    var metricLabel2Input = document.getElementById('metricLabel2');

    var clearBtn = document.getElementById('clearBtn');
    var exportBtn = document.getElementById('exportBtn');
    var importInput = document.getElementById('importInput');
    var resetDefaultBtn = document.getElementById('resetDefaultBtn');

    var projectList = document.getElementById('projectList');
    var projectTotal = document.getElementById('projectTotal');

    var projects = store.getProjects();

    function escapeHtml(value) {
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function setMessage(element, text, type) {
        if (!element) {
            return;
        }

        element.textContent = text || '';
        element.className = 'admin-message';

        if (type) {
            element.classList.add(type);
        }
    }

    function setLoggedIn(isLoggedIn) {
        if (authCard) {
            authCard.hidden = isLoggedIn;
        }

        if (adminPanel) {
            adminPanel.hidden = !isLoggedIn;
        }
    }

    function isLoggedIn() {
        return sessionStorage.getItem(ADMIN_SESSION_KEY) === '1';
    }

    function populateTypeOptions() {
        projectTypeInput.innerHTML = store.PROJECT_TYPES
            .map(function (type) {
                return '<option value="' + escapeHtml(type.id) + '">' + escapeHtml(type.label) + '</option>';
            })
            .join('');
    }

    function updateCounter() {
        if (!projectTotal) {
            return;
        }

        projectTotal.textContent = projects.length + ' ta';
    }

    function getProjectIndex(id) {
        return projects.findIndex(function (item) {
            return item.id === id;
        });
    }

    function renderProjectList() {
        updateCounter();

        if (!projects.length) {
            projectList.innerHTML = '<div class="admin-empty">Hozircha loyiha yo`q. Birinchi loyihani qo`shing.</div>';
            return;
        }

        projectList.innerHTML = projects.map(function (project, index) {
            var techText = Array.isArray(project.tech) && project.tech.length
                ? project.tech.join(', ')
                : 'Tech stack kiritilmagan';

            var metricText = Array.isArray(project.metrics) && project.metrics.length
                ? project.metrics.map(function (metric) {
                    return metric.value + ' ' + metric.label;
                }).join(' | ')
                : 'Metric yo`q';

            var linkHtml = project.url
                ? '<a class="admin-project-link" href="' + escapeHtml(project.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(project.url) + '</a>'
                : '<span class="admin-project-meta">Link yo`q</span>';

            return [
                '<div class="admin-project-item" data-id="' + escapeHtml(project.id) + '">',
                '  <div class="admin-project-top">',
                '    <div class="admin-project-title">' + escapeHtml((index + 1) + '. ' + project.title) + '</div>',
                '    <span class="admin-project-type mono">' + escapeHtml(store.getTypeLabel(project.type)) + '</span>',
                '  </div>',
                '  <div class="admin-project-meta">Tag: ' + escapeHtml(project.tag || '-') + '</div>',
                '  <div class="admin-project-meta">' + escapeHtml(project.description) + '</div>',
                '  <div class="admin-project-meta">Tech: ' + escapeHtml(techText) + '</div>',
                '  <div class="admin-project-meta">Metric: ' + escapeHtml(metricText) + '</div>',
                '  <div>' + linkHtml + '</div>',
                '  <div class="admin-item-actions">',
                '    <button type="button" class="admin-small-btn" data-action="edit" data-id="' + escapeHtml(project.id) + '">Edit</button>',
                '    <button type="button" class="admin-small-btn" data-action="up" data-id="' + escapeHtml(project.id) + '">Yuqoriga</button>',
                '    <button type="button" class="admin-small-btn" data-action="down" data-id="' + escapeHtml(project.id) + '">Pastga</button>',
                '    <button type="button" class="admin-small-btn" data-action="delete" data-id="' + escapeHtml(project.id) + '">Delete</button>',
                '  </div>',
                '</div>'
            ].join('');
        }).join('');
    }

    function clearForm() {
        projectForm.reset();
        projectIdInput.value = '';
        projectTypeInput.value = store.PROJECT_TYPES[0].id;
        formTitle.textContent = 'Yangi loyiha qo`shish';
        setMessage(formMessage, '', null);
    }

    function buildMetrics() {
        var pairs = [
            { value: metricValue1Input.value.trim(), label: metricLabel1Input.value.trim() },
            { value: metricValue2Input.value.trim(), label: metricLabel2Input.value.trim() }
        ];

        var metrics = [];

        for (var i = 0; i < pairs.length; i += 1) {
            var pair = pairs[i];

            if (!pair.value && !pair.label) {
                continue;
            }

            if (!pair.value || !pair.label) {
                throw new Error('Metric qiymat va nomi birga kiritilishi kerak.');
            }

            metrics.push(pair);
        }

        return metrics;
    }

    function buildProjectFromForm() {
        var title = projectTitleInput.value.trim();
        var type = projectTypeInput.value.trim();
        var tag = projectTagInput.value.trim();
        var rawUrl = projectUrlInput.value.trim();
        var description = projectDescriptionInput.value.trim();

        if (!title || !type || !rawUrl || !description) {
            throw new Error('Nomi, turi, link va tavsif majburiy.');
        }

        var url = store.normalizeUrl(rawUrl);

        if (!/^https?:\/\//i.test(url)) {
            throw new Error('Link formati noto`g`ri.');
        }

        var tech = projectTechInput.value
            .split(',')
            .map(function (item) {
                return item.trim();
            })
            .filter(Boolean);

        var metrics = buildMetrics();

        return store.normalizeProject({
            id: projectIdInput.value.trim() || store.createId(),
            title: title,
            type: type,
            tag: tag,
            url: url,
            description: description,
            tech: tech,
            featured: projectFeaturedInput.checked,
            metrics: metrics
        }, 0);
    }

    function saveProjects() {
        projects = store.saveProjects(projects);
        renderProjectList();
    }

    function fillForm(project) {
        projectIdInput.value = project.id;
        projectTitleInput.value = project.title;
        projectTypeInput.value = project.type;
        projectTagInput.value = project.tag || '';
        projectUrlInput.value = project.url || '';
        projectTechInput.value = Array.isArray(project.tech) ? project.tech.join(', ') : '';
        projectDescriptionInput.value = project.description || '';
        projectFeaturedInput.checked = Boolean(project.featured);

        metricValue1Input.value = project.metrics[0] ? project.metrics[0].value : '';
        metricLabel1Input.value = project.metrics[0] ? project.metrics[0].label : '';
        metricValue2Input.value = project.metrics[1] ? project.metrics[1].value : '';
        metricLabel2Input.value = project.metrics[1] ? project.metrics[1].label : '';

        formTitle.textContent = 'Loyihani tahrirlash';
    }

    function deleteProject(id) {
        var idx = getProjectIndex(id);

        if (idx < 0) {
            return;
        }

        var target = projects[idx];

        if (!window.confirm('"' + target.title + '" loyihasini o`chirishni tasdiqlaysizmi?')) {
            return;
        }

        projects.splice(idx, 1);
        saveProjects();
        setMessage(listMessage, 'Loyiha o`chirildi.', 'ok');
    }

    function moveProject(id, direction) {
        var idx = getProjectIndex(id);

        if (idx < 0) {
            return;
        }

        var next = idx + direction;

        if (next < 0 || next >= projects.length) {
            return;
        }

        var temp = projects[idx];
        projects[idx] = projects[next];
        projects[next] = temp;

        saveProjects();
        setMessage(listMessage, 'Loyihalar tartibi yangilandi.', 'ok');
    }

    loginForm.addEventListener('submit', function (event) {
        event.preventDefault();

        var passwordInput = document.getElementById('adminPassword');
        var entered = passwordInput.value;

        if (entered !== ADMIN_PASSWORD) {
            setMessage(loginMessage, 'Parol noto`g`ri.', 'error');
            return;
        }

        sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
        setLoggedIn(true);
        setMessage(loginMessage, '', null);
        passwordInput.value = '';
    });

    logoutBtn.addEventListener('click', function () {
        sessionStorage.removeItem(ADMIN_SESSION_KEY);
        setLoggedIn(false);
        setMessage(listMessage, '', null);
    });

    projectForm.addEventListener('submit', function (event) {
        event.preventDefault();

        try {
            var project = buildProjectFromForm();
            var idx = getProjectIndex(project.id);

            if (idx >= 0) {
                projects[idx] = project;
                setMessage(formMessage, 'Loyiha yangilandi.', 'ok');
            } else {
                projects.unshift(project);
                setMessage(formMessage, 'Yangi loyiha qo`shildi.', 'ok');
            }

            saveProjects();
            clearForm();
        } catch (error) {
            setMessage(formMessage, error.message || 'Xatolik yuz berdi.', 'error');
        }
    });

    clearBtn.addEventListener('click', function () {
        clearForm();
    });

    projectList.addEventListener('click', function (event) {
        var button = event.target.closest('button[data-action]');

        if (!button) {
            return;
        }

        var action = button.dataset.action;
        var id = button.dataset.id;

        if (action === 'edit') {
            var idx = getProjectIndex(id);
            if (idx >= 0) {
                fillForm(projects[idx]);
                setMessage(formMessage, 'Tahrirlash rejimi yoqildi.', 'ok');
            }
            return;
        }

        if (action === 'delete') {
            deleteProject(id);
            return;
        }

        if (action === 'up') {
            moveProject(id, -1);
            return;
        }

        if (action === 'down') {
            moveProject(id, 1);
        }
    });

    exportBtn.addEventListener('click', function () {
        var content = store.exportProjectsToText();
        var blob = new Blob([content], { type: 'application/json' });
        var link = document.createElement('a');
        var fileName = 'portfolio-projects-' + new Date().toISOString().slice(0, 10) + '.json';

        link.href = URL.createObjectURL(blob);
        link.download = fileName;
        link.click();
        URL.revokeObjectURL(link.href);

        setMessage(listMessage, 'JSON export yuklab olindi.', 'ok');
    });

    importInput.addEventListener('change', function () {
        var file = importInput.files && importInput.files[0];

        if (!file) {
            return;
        }

        file.text()
            .then(function (text) {
                var count = store.importProjectsFromText(text);
                projects = store.getProjects();
                renderProjectList();
                clearForm();
                setMessage(listMessage, count + ' ta loyiha import qilindi.', 'ok');
            })
            .catch(function (error) {
                setMessage(listMessage, error.message || 'Import xatoligi.', 'error');
            })
            .finally(function () {
                importInput.value = '';
            });
    });

    resetDefaultBtn.addEventListener('click', function () {
        if (!window.confirm('Barcha admin ma`lumotlarini default holatga qaytarilsinmi?')) {
            return;
        }

        store.resetProjects();
        projects = store.getProjects();
        renderProjectList();
        clearForm();
        setMessage(listMessage, 'Loyihalar default holatga qaytarildi.', 'ok');
    });

    populateTypeOptions();
    clearForm();
    renderProjectList();

    setLoggedIn(isLoggedIn());
})();
