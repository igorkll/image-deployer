{

let selectedImage = document.getElementById("selectedImage")
let selectedDisk = document.getElementById("selectedDisk")
let deploy = document.getElementById("deploy")

function setSelectList(selectObject, options) {
    selectObject.innerHTML = ""

    options.forEach(item => {
        const option = document.createElement("option")
        option.value = item
        option.textContent = item
        selectObject.appendChild(option)
    })
}

function refreshImagesList() {
    setSelectList(selectedImage, ["test 1", "test 2"])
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