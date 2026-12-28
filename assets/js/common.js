$(document).ready(function() {
    $('a.abstract').click(function() {
        $(this).parent().parent().find(".abstract.hidden").toggleClass('open');
    });
    $('a.bibtex').click(function() {
        $(this).parent().parent().find(".bibtex.hidden").toggleClass('open');
    });
    $('a').removeClass('waves-effect waves-light');

    // Unified Lightbox Modal
    var $lightbox = $('#site-lightbox');
    if (!$lightbox.length) return;

    var $img = $('#site-lightbox-img');
    var $video = $('#site-lightbox-video');
    var videoEl = $video.get(0);
    var $caption = $('#site-lightbox-caption');
    var $closeBtn = $lightbox.find('.site-lightbox-close');
    var customClass = '';

    function closeLightbox() {
        $lightbox.removeClass('open').attr('aria-hidden', 'true');
        $('body').removeClass('lightbox-open');
        if (videoEl) {
            videoEl.pause();
            videoEl.removeAttribute('src');
            videoEl.load();
        }
        $video.hide();
        $img.hide().attr('src', '').attr('alt', '');
        if (customClass) {
            $img.removeClass(customClass);
            $video.removeClass(customClass);
            customClass = '';
        }
        $caption.text('').hide();
    }

    function openLightbox($trigger) {
        var src = $trigger.attr('data-lightbox-src');
        if (!src) return;
        var type = ($trigger.attr('data-lightbox-type') || 'image').toLowerCase();
        var caption = $trigger.attr('data-lightbox-caption') || '';
        var extraClass = $trigger.attr('data-lightbox-class') || '';

        if (customClass) {
            $img.removeClass(customClass);
            $video.removeClass(customClass);
            customClass = '';
        }

        if (type === 'video' && videoEl) {
            $img.hide().attr('src', '');
            if (extraClass) {
                $video.addClass(extraClass);
                customClass = extraClass;
            }
            $video.show();
            videoEl.src = src;
            videoEl.load();
            var playPromise = videoEl.play();
            if (playPromise && typeof playPromise.catch === 'function') {
                playPromise.catch(function() {});
            }
        } else {
            if (videoEl) {
                videoEl.pause();
                videoEl.removeAttribute('src');
                videoEl.load();
            }
            $video.hide();
            if (extraClass) {
                $img.addClass(extraClass);
                customClass = extraClass;
            }
            $img.attr('src', src).attr('alt', caption || 'Preview').show();
        }

        if (caption) {
            $caption.text(caption).show();
        } else {
            $caption.text('').hide();
        }

        $lightbox.addClass('open').attr('aria-hidden', 'false');
        $('body').addClass('lightbox-open');
    }

    $(document).on('click', '[data-lightbox-src]', function(e) {
        e.preventDefault();
        openLightbox($(this));
    });

    $closeBtn.on('click', function(e) {
        e.stopPropagation();
        closeLightbox();
    });

    $lightbox.on('click', function(e) {
        if (e.target === $lightbox.get(0) || $(e.target).hasClass('site-lightbox-body')) {
            closeLightbox();
        }
    });

    $(document).on('keydown', function(e) {
        if (e.key === 'Escape' && $lightbox.hasClass('open')) {
            closeLightbox();
        }
    });

    // Publication search and topic filter
    $('.publications').each(function() {
        var $container = $(this);
        var $bar = $container.find('.pub-filter-bar');
        if (!$bar.length) return;

        var $input = $bar.find('.pub-search-input');
        var $clearBtn = $bar.find('.pub-search-clear');
        var $countEl = $bar.find('.pub-result-count');
        var $chips = $bar.find('.pub-chip');
        var $empty = $container.find('.pub-empty-state');
        var $resetBtn = $container.find('.pub-reset-btn');
        var $items = $container.find('ol.bibliography > li');
        var total = $items.length;
        var activeTopic = 'all';

        var records = $items.map(function() {
            var $li = $(this);
            var $row = $li.find('.pub-row');
            var rawTopics = ($row.attr('data-topics') || '').toLowerCase();
            var topics = rawTopics
                .split(',')
                .map(function(t) { return t.trim(); })
                .filter(Boolean);
            var meta = ($row.attr('data-search') || '').toLowerCase();
            var text = ($row.text() || '').toLowerCase();
            return {
                el: this,
                topics: topics,
                haystack: (meta + ' ' + text).replace(/\s+/g, ' ')
            };
        }).get();

        // Populate dynamic chip counts
        $chips.each(function() {
            var $chip = $(this);
            var topic = ($chip.attr('data-topic') || '').toLowerCase();
            var count = 0;
            if (topic === 'all') {
                count = total;
            } else {
                for (var i = 0; i < records.length; i++) {
                    if (records[i].topics.indexOf(topic) !== -1) count++;
                }
                if (count === 0) {
                    $chip.hide();
                }
            }
            $chip.find('.chip-count').text(count);
        });

        function applyFilter() {
            var query = $.trim($input.val() || '').toLowerCase();
            var tokens = query ? query.split(/\s+/).filter(Boolean) : [];
            var isFiltered = (activeTopic !== 'all') || tokens.length > 0;
            var visibleCount = 0;

            for (var i = 0; i < records.length; i++) {
                var rec = records[i];
                var topicOk = (activeTopic === 'all') || rec.topics.indexOf(activeTopic) !== -1;
                var queryOk = true;
                for (var j = 0; j < tokens.length; j++) {
                    var tok = tokens[j];
                    if (tok.length <= 2 && /^[a-z0-9]+$/.test(tok)) {
                        var re = new RegExp('(^|[^a-z0-9])' + tok + '([^a-z0-9]|$)');
                        if (!re.test(rec.haystack)) {
                            queryOk = false;
                            break;
                        }
                    } else if (rec.haystack.indexOf(tok) === -1) {
                        queryOk = false;
                        break;
                    }
                }
                var show = topicOk && queryOk;
                rec.el.style.display = show ? '' : 'none';
                if (show) visibleCount++;
            }

            // Hide empty year headings on /publications/
            $container.find('h2.year').each(function() {
                var $year = $(this);
                var $list = $year.nextAll('ol.bibliography').first();
                if ($list.length) {
                    var anyVisible = $list.children('li').filter(function() {
                        return this.style.display !== 'none';
                    }).length > 0;
                    $year.toggle(anyVisible);
                    $list.toggle(anyVisible);
                }
            });

            $clearBtn.prop('hidden', !query);
            $empty.prop('hidden', visibleCount > 0);
            if (isFiltered) {
                $countEl.text(visibleCount + ' / ' + total + ' matched');
            } else {
                $countEl.text(total + (total === 1 ? ' paper' : ' papers'));
            }
        }

        $input.on('input', applyFilter);

        $input.on('keydown', function(e) {
            if (e.key === 'Escape' && $input.val()) {
                e.stopPropagation();
                $input.val('');
                applyFilter();
            }
        });

        $clearBtn.on('click', function() {
            $input.val('').focus();
            applyFilter();
        });

        $chips.on('click', function() {
            var $chip = $(this);
            activeTopic = ($chip.attr('data-topic') || 'all').toLowerCase();
            $chips.removeClass('active').attr('aria-pressed', 'false');
            $chip.addClass('active').attr('aria-pressed', 'true');
            applyFilter();
        });

        $resetBtn.on('click', function() {
            $input.val('');
            activeTopic = 'all';
            $chips.removeClass('active').attr('aria-pressed', 'false');
            $chips.filter('[data-topic="all"]').addClass('active').attr('aria-pressed', 'true');
            applyFilter();
        });

        $chips.attr('aria-pressed', 'false');
        $chips.filter('.active').attr('aria-pressed', 'true');
        applyFilter();
    });
});
