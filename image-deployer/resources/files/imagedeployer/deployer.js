{

const fs = require('fs')
const path = require('path')
const { execSync, spawn } = require('child_process')

const globalNodeModules = execSync('npm root -g').toString().trim()

function globalRequire(name) {
    return require(path.join(globalNodeModules, name))
}

const drivelist = globalRequire('drivelist')

let selectedImage = document.getElementById("selectedImage")
let selectedDisk = document.getElementById("selectedDisk")
let deploy = document.getElementById("deploy")
let progress = document.getElementById("progress")
let message = document.getElementById("message")
let messageClose = document.getElementById("message-close")
let messageText = document.getElementById("message-text")

function setSelectList(selectObject, options, values) {
    selectObject.innerHTML = ""

    options.forEach((item, index) => {
        const option = document.createElement("option")
        console.log(values)
        option.value = values[index]
        option.textContent = item
        selectObject.appendChild(option)
    })
}

function refreshImagesList() {
    const dir = "/data"
    const files = fs.readdirSync(dir)
    const names = []
    const paths = []

    for (const name of files) {
        names.push(path.basename(name, path.extname(name)))
        paths.push(path.join(dir, name))
    }

    setSelectList(selectedImage, names, paths)
}

function refreshDisksList() {
    listDisks().then((drives) => {
        setSelectList(selectedDisk, drives[0], drives[1])
    })
    
}

async function listDisks() {
    const drives = await drivelist.list()

    const names = []
    const paths = []

    drives.forEach(d => {
        const isRoot = d.mountpoints.some(m => m.path == "/")

        if (!d.isVirtual && !isRoot) {
            names.push(d.description)
            paths.push(d.device)
        }
    })

    return [ names, paths ]
}

function setProgress(value) {
    progress.style.width = value + '%'
    if (value != 0) {
        document.documentElement.classList.add("lock-controls")
    } else {
        document.documentElement.classList.remove("lock-controls")
    }
}

refreshImagesList()
refreshDisksList()

function deployImage(imagePath, devicePath, onProgress, onStatus) {
    const totalSize = fs.statSync(imagePath).size

    const dd = spawn("dd", [
        `if=${imagePath}`,
        `of=${devicePath}`,
        "bs=4M",
        "status=progress",
        "conv=fsync"
    ], {
        env: {
            ...process.env,
            LC_ALL: "C"
        }
    })

    dd.stderr.on("data", data => {
        const str = data.toString()
        const match = str.match(/(\d+)\s+bytes/)

        if (match) {
            console.log(match)
            const written = parseInt(match[1], 10)
            const progress = Math.min(written / totalSize, 1)
            let value = progress * 100
            if (value < 1) value = 1
            onProgress(Math.floor(value))
        }
    })

    dd.on("close", code => {
        if (code !== 0) {
            let err = "dd failed with code: " + code
            console.log(err)
            onProgress(0)
            onStatus(err)
        } else {
            onProgress(0)
            onStatus("The image has been successfully written")
        }
    })
}

function showMessage(msgtext) {
    messageText.innerText = msgtext
    message.style.display = 'flex'
    document.documentElement.classList.add("lock-controls")
}

deploy.addEventListener("click", event => {
    const imagefile = selectedImage.value
    const disk = selectedDisk.value
    setProgress(1)
    deployImage(imagefile, "/home/bananapen/Документы/ttt", setProgress, showMessage)
})

messageClose.addEventListener("click", event => {
    message.style.display = 'none'
    document.documentElement.classList.remove("lock-controls")
})

}