(function () {
    'use strict';

    var store = window.PortfolioProjectStore;

    if (!store) {
        return;
    }

    var grid = document.getElementById('projectsGrid');
    var emptyState = document.getElementById('projectEmpty');
    var filtersRoot = document.getElementById('projectFilters');
    var countLabel = document.getElementById('projectCount');

    if (!grid) {
        return;
    }

    var currentType = 'all';

    function escapeHtml(value) {
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function renderTech(tech) {
        if (!Array.isArray(tech) || tech.length === 0) {
            return '';
        }

        var tags = tech.map(function (item) {
            return '<span>' + escapeHtml(item) + '</span>';
        }).join('');

        return '<div class="project-tech">' + tags + '</div>';
    }

    function renderMetrics(metrics) {
        if (!Array.isArray(metrics) || metrics.length === 0) {
            return '';
        }

        var html = metrics.map(function (item) {
            return '<div class="metric"><span class="metric-val">' + escapeHtml(item.value) + '</span><span>' + escapeHtml(item.label) + '</span></div>';
        }).join('');

        return '<div class="project-metrics">' + html + '</div>';
    }

    function renderAction(project) {
        if (!project.url) {
            return '<span class="project-link is-disabled">Link qo`shilmagan</span>';
        }

        return '<a href="' + escapeHtml(project.url) + '" target="_blank" rel="noopener noreferrer" class="project-link">Loyihani ochish</a>';
    }

    function cardTemplate(project, index) {
        var typeLabel = store.getTypeLabel(project.type);
        var projectTag = project.tag || typeLabel;
        var description = project.description || 'Ushbu loyiha uchun tavsif hozircha qo`shilmagan.';
        var cardClass = project.featured ? 'project-card featured reveal-up' : 'project-card reveal-up';

        return [
            '<article class="' + cardClass + '">',
            '  <div class="project-card-inner">',
            '    <div class="project-header">',
            '      <span class="project-num mono">' + String(index + 1).padStart(2, '0') + '</span>',
            '      <span class="project-tag">' + escapeHtml(projectTag) + '</span>',
            '    </div>',
            '    <h3>' + escapeHtml(project.title) + '</h3>',
            '    <p>' + escapeHtml(description) + '</p>',
            '    <span class="project-kind mono">' + escapeHtml(typeLabel) + '</span>',
            renderTech(project.tech),
            renderMetrics(project.metrics),
            '    <div class="project-link-wrap">' + renderAction(project) + '</div>',
            '  </div>',
            project.featured ? '  <div class="project-glow"></div>' : '',
            '</article>'
        ].join('');
    }

    function updateCount(total) {
        if (!countLabel) {
            return;
        }

        countLabel.textContent = total + ' ta loyiha';
    }

    function renderProjects() {
        var projects = store.getProjects();
        var filtered = currentType === 'all'
            ? projects
            : projects.filter(function (item) { return item.type === currentType; });

        if (filtered.length === 0) {
            grid.innerHTML = '';
            if (emptyState) {
                emptyState.hidden = false;
            }
            updateCount(0);
            return;
        }

        if (emptyState) {
            emptyState.hidden = true;
        }

        grid.innerHTML = filtered.map(cardTemplate).join('');

        if (typeof window.initProjectCardHover === 'function') {
            window.initProjectCardHover(grid);
        }

        updateCount(filtered.length);
    }

    function initFilters() {
        if (!filtersRoot) {
            return;
        }

        filtersRoot.addEventListener('click', function (event) {
            var btn = event.target.closest('.project-filter');

            if (!btn) {
                return;
            }

            var type = btn.dataset.type || 'all';
            currentType = type;

            filtersRoot.querySelectorAll('.project-filter').forEach(function (item) {
                item.classList.toggle('active', item === btn);
            });

            renderProjects();
        });
    }

    window.addEventListener('storage', function (event) {
        if (event.key !== store.STORAGE_KEY) {
            return;
        }

        renderProjects();
    });

    initFilters();
    renderProjects();
})();
