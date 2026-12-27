export const lessons = [
  {
    name: "Meet the kernel",
    time: "8 min",
    intro:
      "Discover what a kernel does and how it connects your software to the hardware beneath it.",
    title: "What is a kernel?",
    body: "The kernel is the core of an operating system. It sits between the programs you run and the physical hardware of your computer, managing how they work together.",
    topic: "From C to the screen",
    detail:
      "Imagine your C program calls printf. Once the output buffer flushes, the C library can ask Linux to write those bytes. This request is a system call. The kernel checks the destination and passes the bytes to a terminal or file. Your program never has to control the hardware directly.",
    task: "Identify the running kernel",
    explain:
      "Open a terminal on Linux. Type each command and press Enter. The first prints the kernel name. The second prints its release. Keep this host release handy to compare with the kernel you’ll build.",
    cmd: "uname -s\nuname -r",
    result: "Linux\n6.8.0-52-generic",
    check:
      "Your release will vary. The host is your everyday system. Later you’ll start a guest, a separate virtual computer running Linux built from source.",
    fix: "If you get Darwin or a command error, switch to the Linux environment described in Chapter 2. You can still try every example in the practice lab.",
    q: "What lets a program request work from the kernel?",
    choices: ["A compiler", "A system call", "A source archive"],
    answer: 1,
    why: "A system call is a controlled way for a program to ask the kernel for a service, such as writing bytes.",
  },
  {
    name: "Set up your tools",
    time: "15 min",
    intro:
      "Prepare a Linux workspace and install the tools that turn C source files into a bootable kernel.",
    title: "Choose a workspace",
    body: "Use Ubuntu 24.04 LTS on an x86-64 PC, in a virtual machine, or in Ubuntu on WSL 2. Plan for 20 GB of free disk space, 4 GB of RAM and an internet connection. On Windows, run wsl --install -d Ubuntu-24.04 in an administrator PowerShell, restart if prompted, then open Ubuntu and choose a username and password.",
    topic: "Check before installing",
    detail:
      "In Ubuntu, run uname -m and df -h ~. Look for x86_64 and at least 20G in the Avail column. The tilde means your home directory. Stay there even on WSL. These instructions assume Bash and a fresh kernel-lab folder. On other architectures use an x86-64 Ubuntu VM or follow the simulator.",
    task: "Install the build tools",
    explain:
      "sudo gives one command administrator privileges. Your password stays invisible as you type. apt update refreshes the package list. Review the install prompt and type Y to accept. GCC compiles C, make follows build recipes, and QEMU runs the guest. The remaining packages help configure, download and package Linux.",
    cmd: "sudo apt update\nsudo apt install build-essential bc bison flex libssl-dev libelf-dev dwarves curl xz-utils qemu-system-x86\nmkdir -p ~/kernel-lab\ncd ~/kernel-lab\nwhich gcc make qemu-system-x86_64",
    result: "/usr/bin/gcc\n/usr/bin/make\n/usr/bin/qemu-system-x86_64",
    check:
      "Check for all three paths after the installation messages. mkdir -p creates the folder if needed and cd enters it. Use your regular user for all remaining steps.",
    fix: "If apt cannot find a package, check your connection and the output of sudo apt update. If sudo is unavailable, use an Ubuntu environment where you have administrator access.",
    q: "Which tool turns C into machine code?",
    choices: ["GCC", "QEMU", "mkdir"],
    answer: 0,
    why: "GCC is the compiler. QEMU runs a virtual machine and mkdir creates a directory.",
  },
  {
    name: "Get the source",
    time: "10 min",
    intro:
      "Download a fixed Linux release, verify the archive and explore its source tree.",
    title: "Start with source code",
    body: "You’ll compile Linux 6.12.30 from its original source. This fixed version keeps our examples repeatable. Use it only for this offline guest exercise. For everyday systems use maintained distribution updates.",
    topic: "Read the download command",
    detail:
      "curl fetches a file directly in the terminal. The flags make errors visible, follow redirects and save the original name. The long string below is a SHA-256 checksum, a fingerprint of the expected file. The pipe sends echo’s text to the checker. Stop if the check fails.",
    task: "Fetch and unpack Linux",
    explain:
      "Run the lines in order. Wait for OK before using tar. The x tells tar to extract, and f tells it which file to read. ls lists three important directories. Keep the extracted folder for the rest of the course.",
    cmd: "cd ~/kernel-lab\ncurl -fLO https://cdn.kernel.org/pub/linux/kernel/v6.x/linux-6.12.30.tar.xz\necho 'df046a48971e40ce0b2e003e7e55b6b1e7da2912120eb216d5d6c8450c9cf82e  linux-6.12.30.tar.xz' | sha256sum -c - && tar xf linux-6.12.30.tar.xz\ncd linux-6.12.30\nls -d arch drivers init",
    result: "linux-6.12.30.tar.xz: OK\narch  drivers  init",
    check:
      "arch holds processor-specific code, drivers talks to devices, and init includes Linux startup code. The && operator only runs extraction after a successful check.",
    fix: "If you see FAILED, stop. Check the filename and download the archive again. A missing directory usually means extraction failed or you are in the wrong folder. Run pwd to check your location.",
    q: "Why check the archive before extracting?",
    choices: [
      "To start the guest",
      "To compile the files",
      "To detect a mismatched download",
    ],
    answer: 2,
    why: "The checksum changes if the downloaded bytes differ from the expected archive.",
  },
  {
    name: "Configure Linux",
    time: "12 min",
    intro:
      "Choose a starting configuration and give your kernel a release name you’ll recognize at boot.",
    title: "Choose what goes in",
    body: "Linux supports thousands of features. A hidden text file called .config records your choices. A setting of y builds a feature into the kernel, m builds a separate module, and a disabled feature is left out.",
    topic: "Start from a working preset",
    detail:
      "x86_64_defconfig selects standard options for a 64-bit PC. We need built-in support for an initial filesystem and the serial console because the guest won’t have a disk of extra modules. Running the preset again resets your choices.",
    task: "Label your kernel",
    explain:
      "scripts/config edits .config. Give LOCALVERSION the suffix -mykernel. olddefconfig keeps your settings and supplies defaults for new questions. grep searches for lines matching the pattern between quotes.",
    cmd: "cd ~/kernel-lab/linux-6.12.30\nmake x86_64_defconfig\nscripts/config --set-str LOCALVERSION -mykernel\nmake olddefconfig\ngrep -E '^CONFIG_(LOCALVERSION|BLK_DEV_INITRD|SERIAL_8250_CONSOLE)=' .config",
    result:
      'CONFIG_LOCALVERSION="-mykernel"\nCONFIG_BLK_DEV_INITRD=y\nCONFIG_SERIAL_8250_CONSOLE=y',
    check:
      "Find the suffix and both y values. The order of the lines may differ. You can see hidden files with ls -a.",
    fix: "If a y is missing, run scripts/config -e BLK_DEV_INITRD -e SERIAL_8250 -e SERIAL_8250_CONSOLE and then make olddefconfig. Check again before building.",
    q: "What does y mean in .config?",
    choices: [
      "Build into the kernel",
      "Load from a separate file",
      "Skip this feature",
    ],
    answer: 0,
    why: "Built-in features are available when the kernel starts.",
  },
  {
    name: "Build the kernel",
    time: "30–90 min",
    intro:
      "Compile your configured source and find the compressed image that QEMU will boot.",
    title: "Let make do the work",
    body: "A Makefile describes how source files depend on each other. make runs GCC to turn individual C files into object files. A linker combines those pieces into a kernel, then the build packages it for boot.",
    topic: "Pick a build target",
    detail:
      "bzImage is the compressed x86 boot image. Asking for this target skips installation on your host. The -j2 flag allows two jobs at once. Compilation can take longer than an hour on a small machine.",
    task: "Compile and inspect",
    explain:
      "Wait for make to finish before checking the files. CC means compilation, LD means linking. ls -lh prints a readable size. The last command asks the build system for the release label.",
    cmd: "cd ~/kernel-lab/linux-6.12.30\nmake -j2 bzImage\nls -lh arch/x86/boot/bzImage\nmake -s kernelrelease",
    result:
      "Kernel: arch/x86/boot/bzImage is ready  (#1)\n-rw-r--r-- 1 user user 13M ... arch/x86/boot/bzImage\n6.12.30-mykernel",
    check:
      "Confirm a nonempty image and the -mykernel suffix. The exact size will vary. Leave the source folder in place. There is no need to install the image or reboot the host.",
    fix: "If GCC is killed, try make -j1 bzImage to reduce memory use. For a missing header, revisit Chapter 2. Read the first error above the final make error. Repeating make reuses successful work.",
    q: "Which file will QEMU load as the kernel?",
    choices: [".config", "arch/x86/boot/bzImage", "Makefile"],
    answer: 1,
    why: "The bzImage contains the compressed kernel and startup code.",
  },
  {
    name: "Write your first init",
    time: "15 min",
    intro:
      "Give Linux its first user program with a few lines of C and a tiny filesystem.",
    title: "What runs after Linux starts?",
    body: "Linux needs a first process in user space. We’ll give it a program called /init inside an initramfs, a small archive unpacked into memory at boot. This program gets process ID 1.",
    topic: "Read the C program",
    detail:
      "struct utsname reserves space for system information. uname fills it through a pointer, and u.release holds the kernel version. fflush sends buffered text to the console before shutdown. reboot with RB_POWER_OFF switches off the guest. The loop keeps PID 1 alive if shutdown fails. Never run this program on your host.",
    task: "Package a tiny filesystem",
    explain:
      "Paste the entire block into Bash. Each cat command writes the following lines to a file until its closing marker. gcc -static bundles the C library into the executable. Linux’s archive tool adds /init and a console device so your program can print. The numbers 755 give the program execute permission.",
    cmd: `cd ~/kernel-lab
cat > init.c <<'ENDC'
#include <stdio.h>
#include <sys/utsname.h>
#include <sys/reboot.h>
#include <unistd.h>
int main(void) {
    struct utsname u;
    if (uname(&u) == 0)
        printf("Hello from Linux %s!\\n", u.release);
    fflush(stdout);
    reboot(RB_POWER_OFF);
    for (;;) pause();
}
ENDC
gcc -static -o init init.c
cat > files.txt <<'ENDLIST'
dir /dev 755 0 0
nod /dev/console 600 0 0 c 5 1
file /init init 755 0 0
ENDLIST
make -C linux-6.12.30 usr/gen_init_cpio
linux-6.12.30/usr/gen_init_cpio files.txt > initramfs.cpio
ls -lh initramfs.cpio`,
    result: "-rw-r--r-- 1 user user 760K ... initramfs.cpio",
    check:
      "The archive should be nonempty. Its size varies. The > symbol sends output to a file, replacing any old contents. The C executable goes inside the archive.",
    fix: "If Bash keeps showing >, type the closing marker on its own line, without spaces. Ctrl+C cancels an unfinished block. If the archive tool reports a missing init, check the gcc output first.",
    q: "Why compile init with -static?",
    choices: [
      "To enable networking",
      "To compress the kernel",
      "To include library code in the executable",
    ],
    answer: 2,
    why: "The tiny filesystem has no shared C library or dynamic loader.",
  },
  {
    name: "Boot with QEMU",
    time: "10 min",
    intro:
      "Start a virtual computer, watch Linux boot and see your own program run.",
    title: "Connect the pieces",
    body: "QEMU emulates a PC. The -kernel option supplies your image, and -initrd supplies the archive. Linux unpacks it and looks for /init. Your host keeps running normally.",
    topic: "Make boot messages visible",
    detail:
      "-m 512M assigns guest memory. -nographic connects the serial port to this terminal, and console=ttyS0 tells Linux where to print. -nic none leaves the guest offline. -no-reboot prevents a restart loop.",
    task: "Run the virtual machine",
    explain:
      "Run this as your ordinary user. A backslash at the end of a line continues the same command on the next line. Wait while the boot messages scroll past.",
    cmd: `cd ~/kernel-lab
qemu-system-x86_64 -m 512M -nic none -nographic -no-reboot \\
  -kernel linux-6.12.30/arch/x86/boot/bzImage \\
  -initrd initramfs.cpio -append "console=ttyS0"`,
    result:
      "Linux version 6.12.30-mykernel ...\nRun /init as init process\nHello from Linux 6.12.30-mykernel!\nreboot: Power down",
    check:
      "The greeting comes from your C program running inside the guest. The guest should shut down and return you to your host prompt. To leave a stuck QEMU session, press Ctrl+A, release both keys, then press X.",
    fix: "A blank console often means a missing console=ttyS0 or serial driver. For No working init found, check that the archive includes executable /init and that you compiled it with -static. Rebuild the archive after every change.",
    q: "Where does the greeting come from?",
    choices: ["The guest’s /init", "Your host shell", "The compiler"],
    answer: 0,
    why: "The guest kernel launches /init, which prints its release to the serial console.",
  },
  {
    name: "Verify your build",
    time: "5 min",
    intro:
      "Check the evidence from your first boot and learn how to repeat the build with a change.",
    title: "Prove which kernel ran",
    body: "Find the Hello line in the previous boot log. Its version came from the running guest. Compare that text with the release recorded in your source tree. Checking uname on the host alone won’t tell you what ran in QEMU.",
    topic: "Try a second build",
    detail:
      "For an optional experiment, repeat Chapter 4 with -second in place of -mykernel, then rebuild the image in Chapter 5 and boot again in Chapter 7. The same /init should now print the new release without any changes to the C code.",
    task: "Compare the two releases",
    explain:
      "Run these on the host after QEMU exits. The first prints the guest build label. The second prints the host release you saw in Chapter 1.",
    cmd: "cd ~/kernel-lab/linux-6.12.30\nmake -s kernelrelease\nuname -r",
    result: "6.12.30-mykernel\n6.8.0-52-generic",
    check:
      "A successful real build has a nonempty bzImage, a guest greeting that matches the first line, and a clean power down. Your host release may differ from this example.",
    fix: "If the greeting does not match, check the -kernel path and rebuild after changing the configuration. If the greeting is absent, repeat Chapters 6 and 7 before claiming a successful boot.",
    q: "What proves your custom kernel ran?",
    choices: [
      "A downloaded archive",
      "The guest greeting matches kernelrelease",
      "An unchanged host release",
    ],
    answer: 1,
    why: "The running guest reported the same release that you configured and built.",
  },
];
export const terms: Record<string, string> = {
  Kernel: "The core software that manages memory, CPU time and device access.",
  Linux: "The open-source kernel used by Ubuntu and many other systems.",
  Shell: "A program such as Bash that reads and runs your commands.",
  "System call": "A request from a program to the kernel.",
  Host: "The computer or environment where you run the build commands.",
  Guest: "The virtual computer running inside QEMU.",
  QEMU: "Software that emulates a computer so you can test a kernel.",
  GCC: "The compiler that translates C into machine code.",
  make: "A program that reads build rules from a Makefile.",
  ".config": "The hidden file that records Linux build options.",
  bzImage: "A bootable, compressed kernel image for x86.",
  initramfs: "A filesystem archive unpacked into RAM when Linux starts.",
  init: "The first user-space process, assigned process ID 1.",
  "Serial console": "A text channel for boot logs and program output.",
  "User space":
    "The environment where ordinary programs run with limited hardware access.",
};
