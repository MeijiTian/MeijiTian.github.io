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
});
