// ==UserScript==
// @name         AMQ Auto-Mute & Multiple Choice Image Search
// @namespace    http://tampermonkey.net
// @version      1.1
// @description  Auto-mutes audio during guessing phase or adds Google Image search links to multiple choice entries for the host.
// @match        https://animemusicquiz.com/*
// @grant        GM_addStyle
// ==/UserScript==

(function () {
    'use strict';

    if (typeof Listener === "undefined") return;

    let isMute = false;
    let lastVolume = 0.5;

    function setupUI() {
        if ($("#qpAutoMuteContainer").length > 0) return;
        if (typeof lobby === "undefined" || lobby.inLobby || lobby.isSpectator || quiz.gameMode === "Ranked") return;

        const container = $(`
            <div id="qpAutoMuteContainer">
                <div id="qpAutoMuteSection">
                    <div class="customCheckbox">
                        <input id="slMute" type="checkbox">
                        <label for="slMute"><i class="fa fa-check" aria-hidden="true"></i></label>
                    </div>
                    <p>Mute</p>
                </div>
            </div>
        `);

        container.find("#slMute").on("change", function () {
            isMute = this.checked;
            if (!isMute) {
                clearImageLinks();
            }
        });

        $("#qpOptionContainerHider").append(container);
    }

    // Re-run UI setup whenever a quiz starts or player rejoins a game
    new Listener("quiz ready", () => {
        setTimeout(setupUI, 500);
    }).bindListener();

    new Listener("Rejoin Game", () => {
        setTimeout(setupUI, 500);
    }).bindListener();

    // Unmute when answer results show
    new Listener("answer results", () => {
        if (isMute && !quiz.isHost) {
            setTimeout(unmuteSound, 10);
        }
    }).bindListener();

    // Mute or attach image links when the next song plays
    new Listener("play next song", () => {
        clearImageLinks();

        if (isMute && !quiz.isHost) {
            setTimeout(muteSound, 10);
        } else if (isMute && quiz.isHost) {
            setTimeout(addImageLinks, 50);
        }
    }).bindListener();

    function muteSound() {
        if (typeof volumeController === "undefined") return;
        if (Number(volumeController.volume) > 0) {
            lastVolume = Number(volumeController.volume);
        }
        volumeController.volume = 0;
        volumeController.adjustVolume();
    }

    function unmuteSound() {
function MuteSound(){
    lastvolume = volumeController.volume;
    volumeController.volume = "0";
    volumeController.adjustVolume();
}
    }

    function clearImageLinks() {
        $(".amqAutoMuteImageLink").remove();
    }

    function addImageLinks() {
        const entries = $(".qpMultipleChoiceEntryText");
        if (entries.length === 0) return;

        entries.each(function () {
            const titleText = $(this).text().trim();
            if (!titleText) return;

            const link = $("<a>", {
                href: `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(titleText)}`,
                target: "_blank",
                rel: "noopener noreferrer",
                class: "amqAutoMuteImageLink",
                text: titleText
            });

            $(this).before(link);
        });
    }

    GM_addStyle(`
        #qpAutoMuteContainer {
            position: absolute;
            z-index: 10;
            top: 0;
            left: 0;
            height: 120%;
            width: 60px;
            transform: translateY(100%) translateX(300%);
        }

        #qpAutoMuteSection {
            height: 100%;
            line-height: 1;
            padding-top: 7px;
            border-bottom-right-radius: 10px;
            border-bottom-left-radius: 10px;
            text-align: center;
            overflow: hidden;
            display: none;
            background-color: #424242;
            box-shadow: 0 0 5px rgb(0, 0, 0);
            pointer-events: initial;
        }

        #qpAutoMuteContainer:hover #qpAutoMuteSection {
            display: block;
        }

        .amqAutoMuteImageLink {
            display: block;
            color: #66b3ff;
            text-decoration: underline;
            margin-bottom: 2px;
        }
    `);

    // Initial check in case the script loads mid-game
    setTimeout(setupUI, 1000);
})();
