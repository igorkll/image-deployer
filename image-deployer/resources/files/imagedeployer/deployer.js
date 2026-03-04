{

const fs = require('fs')
const path = require('path')
const { execSync, spawn } = require('child_process')

const globalNodeModules = execSync('npm root -g').toString().trim()

function globalRequire(name) {
    return require(path.join(globalNodeModules, name))
}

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
        const fullpath = path.join(dir, name)
        const stats = fs.statSync(fullpath)
        if (stats.isFile()) {
            names.push(path.basename(name, path.extname(name)))
            paths.push(fullpath)
        }
    }

    setSelectList(selectedImage, names, paths)
}

function refreshDisksList() {
    listDisks().then((drives) => {
        setSelectList(selectedDisk, drives[0], drives[1])
    })
    
}

async function listDisks() {
    const data = await new Promise((resolve, reject) => {
        const proc = spawn('lsblk', [
            '-J',
            '-o', 'NAME,TYPE,MOUNTPOINT,MODEL'
        ])

        let out = ''
        let err = ''

        proc.stdout.on('data', d => out += d)
        proc.stderr.on('data', d => err += d)

        proc.on('close', code => {
            if (code !== 0) {
                return reject(new Error(err))
            }

            try {
                resolve(JSON.parse(out))
            } catch (e) {
                reject(e)
            }
        })
    })

    const names = []
    const paths = []

    function walk(devices, parentIsRoot = false) {
        for (const d of devices) {
            const mount = d.mountpoint

            let isRoot = mount === '/'
            if (d.children) {
                for (const child of d.children) {
                    if (child.mountpoint === '/') {
                        isRoot = true
                        break
                    }
                }
            }

            const isVirtual = d.name.startsWith('loop') || d.name.startsWith('ram')

            if (d.type === 'disk' && !isVirtual && !isRoot) {
                names.push(d.model || d.name)
                paths.push('/dev/' + d.name)
            }

            if (d.children) {
                walk(d.children, isRoot)
            }
        }
    }

    walk(data.blockdevices)

    return [names, paths]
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
    if (!imagefile) {
        showMessage("The image is not selected")
        return
    }
    if (!disk) {
        showMessage("The disk is not selected")
        return
    }
    setProgress(1)
    deployImage(imagefile, disk, setProgress, showMessage)
})

messageClose.addEventListener("click", event => {
    message.style.display = 'none'
    document.documentElement.classList.remove("lock-controls")
})

document.getElementById("button_terminal").addEventListener("click", event => {
    execSync("weston-terminal")
})

document.getElementById("button_reboot").addEventListener("click", event => {
    execSync("shutdown --no-wall -r now")
})

document.getElementById("button_poweroff").addEventListener("click", event => {
    execSync("shutdown --no-wall now")
})

}