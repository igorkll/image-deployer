# image-deployer
## universal raw image installer for x86
![preview](https://raw.githubusercontent.com/igorkll/image-deployer/refs/heads/main/preview.png)  
![preview](https://raw.githubusercontent.com/igorkll/image-deployer/refs/heads/main/preview2.png)  
This is a simple image installer  
it starts from a USB flash drive and works in both BIOS and UEFI  
running from dvd and on 32-bit machines is not supported!  
the image contains an ext4 DATA partition (the last partition in the image) that will expand to the full size of the media when the installer is first started  
You can put your .img files in this section and the installer will help you install them on your computer's disk  
The project was built using gnubox maker: https://github.com/igorkll/Gnubox-Maker  

current version: https://drive.google.com/file/d/1S_TPnbrVpCp6TOyJG5vLdvbxz-iLMLS_/view?usp=sharing
