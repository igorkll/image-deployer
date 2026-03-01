{

const fs = require('fs')
const path = require('path')

let selectedImage = document.getElementById("selectedImage")
let selectedDisk = document.getElementById("selectedDisk")
let deploy = document.getElementById("deploy")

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
    const files = fs.readdirSync()
    const paths = []
    const names = []

    for (const name of files) {
        paths.push(path.join(dir, name))
        names.push(path.extname(name))
    }

    setSelectList(selectedImage, names, paths)
}

function refreshDisksList() {
    setSelectList(selectedDisk, ["asd 1", "asd 2"])
}

refreshImagesList()
refreshDisksList()

deploy.addEventListener("click", event => {
    console.log("TES")
})

}