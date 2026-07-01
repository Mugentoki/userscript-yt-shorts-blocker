// ==UserScript==
// @name         YT Shorts Blocker
// @namespace    https://mugentoki.dev/
// @version      1.1.0
// @updateURL    https://raw.githubusercontent.com/Mugentoki/userscript-yt-shorts-blocker/main/script.user.js
// @downloadURL  https://raw.githubusercontent.com/Mugentoki/userscript-yt-shorts-blocker/main/script.user.js
// @description  Removes Shorts content from YouTube and redirects away from Shorts
// @author       Mugentoki
// @match        https://www.youtube.com/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=youtube.com
// @grant        none
// ==/UserScript==

(() => {
    'use strict';

    const SHORTS_PATH = '/shorts/';

    init();

    function init() {
        handleNavigation();
        observeDom();
        hookSpaNavigation();
    }

    // -------------------------
    // Navigation handling
    // -------------------------
    function handleNavigation() {
        if (isShortsPage()) {
            redirectHome();
        }
        cleanPage();
    }

    function isShortsPage() {
        return location.pathname.includes(SHORTS_PATH);
    }

    function redirectHome() {
        location.replace('https://www.youtube.com/');
    }

    // -------------------------
    // DOM cleanup
    // -------------------------
    function cleanPage() {
        removeShortsButtons();
        removeShortsSections();
    }

    function removeShortsButtons() {
        document
            .querySelectorAll('a[title="Shorts"], a[aria-label="Shorts"]')
            .forEach(el => el.remove());
    }

    function removeShortsSections() {
        document
            .querySelectorAll('ytd-rich-section-renderer')
            .forEach(section => {
                if (section.querySelector('[is-shorts]')) {
                    section.remove();
                }
            });
    }

    // -------------------------
    // YouTube SPA support
    // -------------------------
    function hookSpaNavigation() {
        const pushState = history.pushState;
        const replaceState = history.replaceState;

        const onChange = () => setTimeout(handleNavigation, 500);

        history.pushState = function (...args) {
            pushState.apply(this, args);
            onChange();
        };

        history.replaceState = function (...args) {
            replaceState.apply(this, args);
            onChange();
        };

        window.addEventListener('popstate', onChange);
    }

    // -------------------------
    // DOM observer
    // Because shorts sections are added on scroll 
    // -------------------------
    function observeDom() {
        const observer = new MutationObserver(() => {
            cleanPage();
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

})();
