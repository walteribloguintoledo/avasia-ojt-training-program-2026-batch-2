const contents = document.querySelectorAll('.content');

let activeContent = document.querySelector('.content.is-active');
let isTransitioning = false;

document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');

    if (!link) {
        return;
    }

    const nextContent = document.getElementById(link.getAttribute('href').slice(1));

    if (!nextContent || !nextContent.classList.contains('content')) {
        return;
    }

    event.preventDefault();
    showContent(nextContent);
});

contents.forEach((content) => {
    const form = content.querySelector('form');

    if (!form) {
        return;
    }

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        showContent(document.getElementById(content.id === 'login' ? 'home' : 'login'));
    });
});

// HELPER
function showContent(nextContent) {
    if (!nextContent || nextContent === activeContent || isTransitioning) {
        return;
    }

    isTransitioning = true;

    const previousPage = activeContent;
    previousPage.classList.remove('is-active');
    previousPage.classList.add('is-leaving');

    window.setTimeout(() => {
        previousPage.hidden = true;
        previousPage.classList.remove('is-leaving');
        nextContent.hidden = false;

        window.requestAnimationFrame(() => {
            window.requestAnimationFrame(() => {
                nextContent.classList.add('is-active');
                activeContent = nextContent;
                isTransitioning = false;
            });
        });
    }, 200);
}
