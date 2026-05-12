let primaryplaylist = []
let secondaryplaylist = []
let supposeddelete=""
let newsongit;
let prevsongit;
const deletebox=document.querySelector(".deleteelem")
const removebtn=document.querySelector(".removebtn")
const cancelremove=document.querySelector(".cancelremove")
const nextplaybut = document.getElementsByClassName("nextplay")[0]
const prevplaybut = document.getElementsByClassName("prevplay")[0]
const audioplayer = document.getElementById("songstoplay")
const controller = document.getElementsByClassName("seek")
const playbutton = document.getElementById("playbut")
const toggleaddbtn = document.getElementsByClassName("toggleaddwindow")[0]
const loader = document.getElementsByClassName("loader-overlay")[0]
const folderbody = document.querySelector(".rsubsecond")
const list = document.querySelector(".playlist")
const songittrator = (arry) => {
    let i = 0
    return () => {
        let step = i
        i += 1
        return arry[step]
    }
}

const nextsongittrator = (array) => {
    let i = array.length - 1
    return () => {
        let step = i
        i -= 1
        return array[step]
    }
}
const debounce = () => {
    let t;
    return (settime) => {
        clearTimeout(t)
        t = setTimeout(() => {
            audioplayer.currentTime = settime
        }, 100);
    }
}
const realdedounce = debounce()
const vdebounce = () => {
    let t;
    return (setvol) => {
        clearTimeout(t)
        t = setTimeout(() => {
            audioplayer.volume = setvol

        }, 100);
    }
}
const realvdedounce = vdebounce()

function toMMSS(seconds) {

    if (!Number.isFinite(seconds)) return "0:00";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
}
cancelremove.addEventListener("click",()=>{
    supposeddelete-""
    deletebox.style.display="none"
})
removebtn.addEventListener("click",()=>{
    let remove=supposeddelete
    let newlist=JSON.parse(localStorage.getItem("musicFolders")).filter(e=> e !=remove)
    localStorage.setItem("musicFolders",JSON.stringify(newlist))
    deletebox.style.display="none"
    getfolder()

})


toggleaddbtn.addEventListener("click", async () => {
    const result = await window.electronAPI.openFile()
    if (result[0] != null) {
        const folderPath = result[0]
        const existingFolders = JSON.parse(localStorage.getItem("musicFolders")) || []
        if (!existingFolders.includes(folderPath)) {
            existingFolders.push(folderPath)
            localStorage.setItem(
                "musicFolders",
                JSON.stringify(existingFolders)
            )
            getfolder()
        }
    }
})
function getfolder() {
    loader.style.display = "flex"
    const folderlist = JSON.parse(localStorage.getItem("musicFolders")) || []
    document.querySelector(".rsubsecond").innerHTML = ""
    folderlist.forEach(element => {
        document.querySelector(".rsubsecond").innerHTML = document.querySelector(".rsubsecond").innerHTML + ` <div class="folder">
                        <div class="folderdata" data-rfolder="${element}" >

                        </div>
                        <h1>${element.split("\\").at(-1)}</h1>
                    </div>`

    });
    loader.style.display = "none"
}
getfolder()

folderbody.addEventListener("click", async (e) => {
    loader.style.display = "flex"

    try {
        let path = e.target.closest(".folderdata").dataset.rfolder

        let data = await window.electronAPI.readDir(path)
        if (!audioplayer.src) {
            audioplayer.src = data[0]
        }
        secondaryplaylist = data
        document.querySelector(".playlist").innerHTML = ""
        secondaryplaylist.forEach((elem) => {
            document.querySelector(".playlist").innerHTML = document.querySelector(".playlist").innerHTML + `<div class="card" data-songpath="${elem}" >
                        <div class="subcard"><img src="svg/music_note_24dp_F43F5E_FILL0_wght400_GRAD0_opsz24.svg" alt="">
                            <h1>
                                ${elem.split("\\").at(-1)}

                            </h1>
                        </div><img id="hit" src="svg/play_circle_24dp_F43F5E_FILL0_wght400_GRAD0_opsz24.svg" alt="">
                    </div>`
        })
    } catch (error) {
        loader.style.display = "none"
        return
    }
    loader.style.display = "none"
})
folderbody.addEventListener("mousedown", async (e) => {
    if(e.button==2){
        try {
            let path = e.target.closest(".folderdata").dataset.rfolder
            supposeddelete=path
            deletebox.firstElementChild.innerHTML=`Do you want to remove "${path.split("\\").at(-1)}" folder?`
            deletebox.style.display="flex"
        } catch (error) {
            deletebox.style.display="none"
        }
    }
})
list.addEventListener("click", (e) => {
    primaryplaylist = secondaryplaylist
    let song = e.target.closest(".card").dataset.songpath
    audioplayer.src = song
    let index = primaryplaylist.findIndex(value => value == song)
    let nextplay = primaryplaylist.slice(index + 1)
    let prevplay = primaryplaylist.slice(0, index)
    newsongit = songittrator(nextplay)
    prevsongit = nextsongittrator(prevplay)
    audioplayer.play()
    playbutton.src = "./svg/pause_50dp_F43F5E_FILL0_wght400_GRAD0_opsz48.svg"
})
nextplaybut.addEventListener("click", () => {
    let song = newsongit()
    if (!song) {
        console.log("nosongs")
        return
    }
    audioplayer.pause()
    audioplayer.src = song
    let index = primaryplaylist.findIndex(value => value == song)
    let nextplay = primaryplaylist.slice(index + 1)
    let prevplay = primaryplaylist.slice(0, index)
    newsongit = songittrator(nextplay)
    prevsongit = nextsongittrator(prevplay)
    audioplayer.play()

})
prevplaybut.addEventListener("click", () => {
    let song = prevsongit()
    if (!song) {
        console.log("nosongs")
        return
    }
    audioplayer.pause()
    audioplayer.src = song
    let index = primaryplaylist.findIndex(value => value == song)
    let nextplay = primaryplaylist.slice(index + 1)
    let prevplay = primaryplaylist.slice(0, index)
    newsongit = songittrator(nextplay)
    prevsongit = nextsongittrator(prevplay)
    audioplayer.play()

})


audioplayer.addEventListener("loadedmetadata", () => {
    let currentsong = audioplayer.currentSrc.split("/")
    console.log(currentsong)
    document.querySelector(".title").innerHTML = currentsong.at(-1).replace(/%/g, " ")
    document.querySelector(".duration").innerHTML = `/${toMMSS(audioplayer.duration)}`
    document.querySelector(".seek").max = audioplayer.duration


})
playbutton.addEventListener("click", () => {
    if (audioplayer.paused) {
        audioplayer.play()
        playbutton.src = "./svg/pause_50dp_F43F5E_FILL0_wght400_GRAD0_opsz48.svg"
    }
    else {
        audioplayer.pause()
        playbutton.src = "./svg/play_arrow_50dp_F43F5E_FILL0_wght400_GRAD0_opsz48.svg"
    }
})
audioplayer.addEventListener("timeupdate", () => {
    document.querySelector(".currentduration").innerHTML = `${toMMSS(audioplayer.currentTime)}`
    document.querySelector(".seek").value = audioplayer.currentTime
})
controller[0].addEventListener("input", (e) => {

    realdedounce(e.target.value)
})
audioplayer.addEventListener('ended', () => {
    audioplayer.pause()
    audioplayer.src = newsongit()
    audioplayer.play()
})
document.querySelector(".volumeseek").addEventListener("input", (e) => {
    let vol = (e.target.value * 10) / 100
    realvdedounce(vol)
})


