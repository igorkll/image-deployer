{

const fs = require('fs')
const path = require('path')

let selectedImage = document.getElementById("selectedImage")
let selectedDisk = document.getElementById("selectedDisk")
let deploy = document.getElementById("deploy")
let progress = document.getElementById("progress")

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
    setSelectList(selectedDisk, ["asd 1", "asd 2"], ["asd 1", "asd 2"])
}

function setProgress(value) {
    progress.style.width = value + '%'
}

refreshImagesList()
refreshDisksList()

deploy.addEventListener("click", event => {
    const imagefile = selectedImage.value
    const disk = selectedDisk.value
    console.log(imagefile);
    console.log(disk);

    setProgress(25)
})

}