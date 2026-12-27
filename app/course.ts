import advanced from "./advanced.json";
const foundation = [
  {
    name: "Meet the kernel",
    time: "8 min",
    intro:
      "Start with the link between software and hardware. In six months, you’ll build Linux and prepare a contribution for review.",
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
    fix: "If you get Darwin or a command error, switch to the Linux environment described in Day 2. You can still try every example in the practice lab.",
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
    name: "Paths and the shell",
    intro: "Find your way around Linux and see how a shell locates commands.",
    title: "Who reads your commands?",
    body: "Bash is a program. It reads your input, expands shortcuts and runs other programs. The kernel keeps a working directory for each process. That directory determines what a relative path like ./init means.",
    topic: "Two ways to name a file",
    detail:
      "A path starting with / begins at the filesystem root. A relative path starts in your working directory. Bash expands ~ to your home folder. When you type a command without a slash, Bash can search directories listed in PATH.",
    task: "Map your workspace",
    explain:
      "Use the same Ubuntu terminal throughout a lab. pwd prints your location. A single dot means here and two dots mean the parent. command -v shows how Bash resolves a name.",
    cmd: "cd ~/kernel-lab\npwd\ncommand -v gcc\ncd ..\npwd\ncd kernel-lab\npwd",
    result:
      "/home/lee/kernel-lab\n/usr/bin/gcc\n/home/lee\n/home/lee/kernel-lab",
    check:
      "Predict the last line before running it. Your username will differ. Write down the absolute path you will use to find your kernel later.",
    fix: "If the first cd fails, run mkdir -p ~/kernel-lab. If gcc has no path, finish Day 2.",
    q: "Which path always starts at the filesystem root?",
    choices: ["./init", "/dev/console", "../init"],
    answer: 1,
    why: "A leading slash starts at the root. The others depend on your current directory.",
    time: "15 min",
  },
  {
    name: "From C to a process",
    intro:
      "Turn a short source file into a program, run it and inspect its exit status.",
    title: "A file and a running process",
    body: "Source is text. GCC translates it and links the result with supporting code to make an executable file. When you run the file, Linux creates a running instance called a process, with memory and an identifier. Two runs can share a file while having different process IDs.",
    topic: "What does return do?",
    detail:
      "Returning from main ends this small program. The shell collects its exit status. By convention zero means success. The next command replaces the saved status, so read it straight away.",
    task: "Build a tiny program",
    explain:
      "Paste the whole block. The quoted marker tells Bash to copy the C lines literally until EOF. The > writes a file in your course folder. gcc -o names the executable. The ./ prefix selects this directory.",
    cmd: 'cd ~/kernel-lab\ncat > hello.c <<\'EOF\'\n#include <stdio.h>\nint main(void) {\n    puts("Hello, Linux!");\n    return 0;\n}\nEOF\ngcc -Wall hello.c -o hello\n./hello\necho "$?"',
    result: "Hello, Linux!\n0",
    check:
      "Change return 0 to return 7 in the source block, compile again and predict the second line. Changing the text file alone leaves the old executable in place.",
    fix: "If Bash shows a > prompt, finish with EOF alone on a line. If ./hello is missing, read the first compiler error.",
    q: 'What will echo "$?" print immediately after a program returns 7?',
    choices: ["7", "Its process ID", "The number of lines printed"],
    answer: 0,
    why: "The shell saves the most recent command’s exit status in $?.",
    time: "20 min",
  },
  {
    name: "System calls",
    intro: "Trace the moment a C program asks Linux to write to your terminal.",
    title: "Why cross into kernel space?",
    body: "Ordinary programs run with limited privileges. To access a protected resource, a program requests a service through a system call. The CPU enters kernel mode, Linux checks the request and returns a result. The same thread can cross this boundary many times.",
    topic: "Read a trace",
    detail:
      "strace shows calls at this boundary. In write(1, text, count), 1 is standard output and count is the requested number of bytes. The result after the equals sign is the number actually written, or an error.",
    task: "Trace yesterday’s hello",
    explain:
      "Install strace in Ubuntu. Restore the original Day 4 program first. The -e filter keeps the trace short. The program output and diagnostic text may appear in a different order.",
    cmd: "sudo apt install strace\ncd ~/kernel-lab\nstrace -e trace=write ./hello",
    result:
      'Hello, Linux!\nwrite(1, "Hello, Linux!\\n", 14) = 14\n+++ exited with 0 +++',
    check:
      "Count the characters. The newline added by puts takes one byte. A library can buffer several calls, so the number of writes can differ from the number of C statements.",
    fix: "If tracing is restricted, use the example output here. If hello is missing, repeat Day 4.",
    q: "What does the final 14 on the write line tell you?",
    choices: [
      "The process ID",
      "The output channel",
      "The bytes Linux accepted",
    ],
    answer: 2,
    why: "The return value reports completed work. Code that writes large buffers must handle short writes too.",
    time: "20 min",
  },
  {
    name: "File descriptors",
    intro:
      "Redirect the same program to a file and see what changes inside Linux.",
    title: "How does a program find its output?",
    body: "Each process has a table of small integers called file descriptors. A descriptor refers to an open resource. The first three usually represent standard input (0), standard output (1) and standard error (2). They can point at a terminal, a file or a pipe.",
    topic: "Redirection happens before the program starts",
    detail:
      "Bash opens the file and connects descriptor 1 to it before running the program. The program still writes to 1. When you boot Linux later, the console device will provide a destination for your guest’s first message.",
    task: "Separate the two output streams",
    explain:
      "The first command group sends normal text to 1 and error text to 2 using >&2. The two redirects save those streams separately. cat reads the saved files.",
    cmd: "cd ~/kernel-lab\n( echo normal; echo warning >&2 ) > normal.txt 2> warning.txt\ncat warning.txt\ncat normal.txt",
    result: "warning\nnormal",
    check:
      "Run the group again without 2> warning.txt. Which message appears immediately? The other is still captured in normal.txt.",
    fix: "Keep 2 next to >. A space between them passes 2 as an argument instead of selecting descriptor 2.",
    q: "Which descriptor should carry diagnostics when output goes to a file?",
    choices: ["0", "2", "1"],
    answer: 1,
    why: "Standard error uses 2, so diagnostics can stay visible when 1 goes elsewhere.",
    time: "15 min",
  },
  {
    name: "Pipes and data flow",
    intro: "Build a small pipeline and explain how its programs communicate.",
    title: "How do unrelated tools cooperate?",
    body: "In a pipeline, Bash asks Linux for a pipe and starts programs with their descriptors connected. One process writes bytes into a kernel buffer. Another reads those bytes in order. This is a form of interprocess communication.",
    topic: "When a reader must wait",
    detail:
      "A read from an empty pipe normally waits while a writer is still open. When all writers close and the buffer empties, the reader gets end of file. A full buffer can also make the writer wait. This lets fast and slow programs cooperate.",
    task: "Count messages from the kernel",
    explain:
      "printf emits three lines. grep keeps lines beginning with kernel. wc -l counts newline characters. The middle program both reads and writes.",
    cmd: "printf 'kernel ready\\nshell ready\\nkernel idle\\n' | grep '^kernel' | wc -l",
    result: "2",
    check:
      "Remove the last stage to see the two matching lines. In your notes, draw the two pipes and label the input and output descriptors. This is your first weekly checkpoint.",
    fix: "If you see 0, match lowercase kernel exactly. Keep the quotes so the backslashes reach printf.",
    q: "A pipe is empty and a writer is still connected. What does a normal blocking read do?",
    choices: [
      "Wait for data or closure",
      "Immediately return end of file",
      "Read from the keyboard",
    ],
    answer: 0,
    why: "The kernel can put the reader to sleep until data arrives or the last writer closes.",
    time: "20 min",
  },
  {
    name: "Process families",
    intro: "Use Linux’s live process table to identify a parent and its child.",
    title: "Where do processes come from?",
    body: "Every process has a process ID (PID). A new child normally records its creator as the parent (PPID). Your interactive Bash shell can keep running while a child does work. That is how a prompt can return before a background job finishes.",
    topic: "The parent collects the result",
    detail:
      "An exited child can leave a small record until its parent collects the status with wait. This record is called a zombie. Even the first process in your tiny guest needs to collect children if you add any.",
    task: "Observe a background job",
    explain:
      "Paste these lines together in Bash. & starts sleep in the background. $! is the latest background PID, $$ is your shell PID, and ps selects the rows to display. wait pauses Bash until sleep finishes.",
    cmd: 'sleep 8 &\nchild=$!\nps -o pid,ppid,stat,comm -p "$$,$child"\nwait "$child"',
    result:
      "  PID  PPID STAT COMMAND\n  510   509 Ss   bash\n  644   510 S    sleep",
    check:
      "Match the PPID on the sleep row to the PID on the bash row. Your numbers and status letters will vary. R indicates runnable or running, and S indicates interruptible sleep.",
    fix: "If the sleep row is gone, the timer expired. Repeat the whole lab as a single paste.",
    q: "Which field identifies the parent?",
    choices: ["STAT", "PID", "PPID"],
    answer: 2,
    why: "The PPID of this live child matches the PID of the Bash process that started it.",
    time: "15 min",
  },
  {
    name: "Fork a child",
    intro:
      "Call fork in C and watch two processes follow different paths through one program.",
    title: "How can one call return twice?",
    body: "fork creates a child process. Each process continues after the call. The child receives zero and the parent receives the child’s PID. A negative result means the attempt failed and no child was created.",
    topic: "Separate views of memory",
    detail:
      "Linux can initially share physical pages between parent and child. With copy-on-write, a write to a shared private page gives the writer its own copy. A change to a local variable in the child stays in the child.",
    task: "Test a private variable",
    explain:
      "pid_t stores a process ID. The child changes x and returns. The parent uses waitpid to collect that child before printing. NULL discards the status and 0 requests ordinary waiting.",
    cmd: 'cd ~/kernel-lab\ncat > family.c <<\'EOF\'\n#include <stdio.h>\n#include <unistd.h>\n#include <sys/wait.h>\nint main(void) {\n    int x = 4;\n    pid_t p = fork();\n    if (p < 0) return 1;\n    if (p == 0) {\n        x++;\n        printf("child %d\\n", x);\n        return 0;\n    }\n    if (waitpid(p, NULL, 0) < 0) return 1;\n    printf("parent %d\\n", x);\n    return 0;\n}\nEOF\ngcc -Wall family.c -o family\n./family',
    result: "child 5\nparent 4",
    check:
      "Try starting x at 10. Predict both lines. The parent waits for the child but never adopts the child’s copy of x.",
    fix: 'If fork is undeclared, check the unistd.h line. If the program prints nothing, check echo "$?" immediately afterward.',
    q: "Why does the parent print 4?",
    choices: [
      "Each process has its own private x",
      "waitpid restores x",
      "The child never runs",
    ],
    answer: 0,
    why: "Waiting controls order. Private memory keeps the two values separate.",
    time: "25 min",
  },
  {
    name: "Replace a program",
    intro:
      "Follow a process as it loads a different executable while keeping its identity.",
    title: "What changes during exec?",
    body: "The exec family replaces a process’s program, stack and other memory mappings with those of a new executable. The PID stays the same. A successful exec never returns to the old code. This is useful after fork when a shell launches a command.",
    topic: "Separate the two operations",
    detail:
      "fork gives a shell a child. exec lets that child run a command. Here we start a temporary Bash to keep your interactive shell safe and ask only the temporary shell to replace itself.",
    task: "Compare the shell PID with ps",
    explain:
      "The outer single quotes keep your current shell from expanding $$. The temporary Bash prints its PID, then exec loads ps into the same process. The -p option selects that PID.",
    cmd: 'bash -c \'echo "before $$"; exec ps -p "$$" -o pid,comm\'',
    result: "before 812\n  PID COMMAND\n  812 ps",
    check:
      "The number stays the same even though the command is now ps. Compare with yesterday’s fork, which created a new PID.",
    fix: "Run the entire quoted line. If you leave out bash -c and run exec directly, your terminal session can end when ps exits.",
    q: "What survives a successful exec?",
    choices: [
      "The previous C stack",
      "The process ID",
      "The original main function",
    ],
    answer: 1,
    why: "exec replaces the program within the existing process.",
    time: "15 min",
  },
  {
    name: "CPU scheduling",
    intro:
      "Compare elapsed time with CPU time and explain why waiting costs little CPU.",
    title: "Who runs next?",
    body: "Linux schedules runnable threads on CPUs. When a thread blocks on a timer or input, Linux can run another thread. Switching requires saving and restoring execution state, including registers and where to continue.",
    topic: "Think in two clocks",
    detail:
      "Elapsed time includes waiting. CPU time measures active execution, split into user code and work the kernel performs for the program. A two-second sleep takes about two seconds of elapsed time even when its CPU use is tiny.",
    task: "Measure a waiting task",
    explain:
      "Use Bash’s time keyword. Then nproc reports the processors available to this command. The kernel build later uses two parallel jobs, which can compete for CPU and memory.",
    cmd: "time sleep 2\nnproc",
    result: "real    0m2.002s\nuser    0m0.001s\nsys     0m0.001s\n4",
    check:
      "Compare real with user plus sys. Try sleep 4. Which value roughly doubles? Your processor count may differ.",
    fix: "If your shell formats time differently, type bash, press Enter and repeat the lab.",
    q: "Why is CPU time so low during sleep?",
    choices: [
      "The timer uses every CPU",
      "Linux pauses the system clock",
      "The waiting thread is not runnable",
    ],
    answer: 2,
    why: "A blocked thread does not need a CPU until it wakes.",
    time: "15 min",
  },
  {
    name: "Threads",
    intro:
      "Create a worker inside a running C program and share a result with the main thread.",
    title: "What does a thread share?",
    body: "Threads in a process share an address space and file descriptors. Each has its own stack and CPU register state. A thread can therefore update a global variable that another thread reads. Compare this with the private x on Day 9.",
    topic: "Wait for a worker",
    detail:
      "pthread_create starts a function on a new thread. Its first argument points to storage for the thread ID. pthread_join waits for that worker to finish and makes its writes visible to the waiting thread.",
    task: "Read a worker’s result",
    explain:
      "The worker takes a generic pointer and returns one. NULL means we pass no data in either direction. The -pthread flag enables thread support. Only one thread writes answer.",
    cmd: "cd ~/kernel-lab\ncat > worker.c <<'EOF'\n#include <stdio.h>\n#include <pthread.h>\nstatic int answer = 0;\nstatic void *work(void *unused) {\n    answer = 42;\n    return NULL;\n}\nint main(void) {\n    pthread_t t;\n    if (pthread_create(&t, NULL, work, NULL)) return 1;\n    if (pthread_join(t, NULL)) return 1;\n    printf(\"answer %d\\n\", answer);\n    return 0;\n}\nEOF\ngcc -Wall -pthread worker.c -o worker\n./worker",
    result: "answer 42",
    check:
      "Change the worker’s value and rebuild. The main thread can see that change after join because both threads use the same global.",
    fix: "If pthread_t is unknown, include pthread.h. If linking fails, verify the full gcc command includes -pthread.",
    q: "Why can main read the new value safely?",
    choices: [
      "A shared variable plus a completed join",
      "fork copied the value",
      "Both threads have the same stack",
    ],
    answer: 0,
    why: "The address space is shared. Joining orders the read after the worker’s write.",
    time: "25 min",
  },
  {
    name: "Locks and races",
    intro: "Protect a shared counter when two threads update it at once.",
    title: "How can an increment get lost?",
    body: "Think of an increment as read, add and store. If two workers read 5 before either stores, each might try to store 6. That sketch explains a lost update. In C, unsynchronized conflicting accesses also cause undefined behavior, so you cannot count on a particular wrong result.",
    topic: "Protect the whole operation",
    detail:
      "A mutex lets one thread at a time enter a critical section. Every worker must lock the same mutex before updating the counter and unlock it afterward. Joining alone only waits for workers to finish.",
    task: "Count with a mutex",
    explain:
      "The initializer prepares one shared lock. Each worker repeats the protected update 10,000 times. The main thread joins both workers before reading the result.",
    cmd: "cd ~/kernel-lab\ncat > counter.c <<'EOF'\n#include <stdio.h>\n#include <pthread.h>\nstatic int count;\nstatic pthread_mutex_t lock = PTHREAD_MUTEX_INITIALIZER;\nstatic void *add(void *unused) {\n    for (int i = 0; i < 10000; i++) {\n        pthread_mutex_lock(&lock);\n        count++;\n        pthread_mutex_unlock(&lock);\n    }\n    return NULL;\n}\nint main(void) {\n    pthread_t a, b;\n    if (pthread_create(&a, NULL, add, NULL)) return 1;\n    if (pthread_create(&b, NULL, add, NULL)) return 1;\n    if (pthread_join(a, NULL) || pthread_join(b, NULL)) return 1;\n    printf(\"%d\\n\", count);\n    return 0;\n}\nEOF\ngcc -Wall -pthread counter.c -o counter\n./counter",
    result: "20000",
    check:
      "Change the loop bound to 500 and predict the total. In your notes, trace the order of two increments when worker B must wait for A.",
    fix: "If your version hangs, check that every lock has an unlock on every path. Press Ctrl+C to stop your lab program.",
    q: "Which action protects count++ while both workers run?",
    choices: [
      "Printing the result later",
      "Locking the same mutex around every update",
      "Giving each worker its own lock",
    ],
    answer: 1,
    why: "Only a shared lock excludes the other worker from the same critical section.",
    time: "30 min",
  },
  {
    name: "Signals and exit",
    intro: "Send a notification to a temporary shell and trace its response.",
    title: "How does Linux notify a process?",
    body: "A signal is a small asynchronous notification. It can arrive while a program is doing something else. Ctrl+C usually sends SIGINT to the foreground process group. Some signals have a default action that a program can replace with a handler.",
    topic: "A request to finish",
    detail:
      "SIGTERM normally asks a process to terminate. A handler can perform cleanup and then exit. SIGKILL cannot be caught. The shell’s trap command lets us demonstrate a handler without writing signal-handling code in C.",
    task: "Handle a signal in a temporary shell",
    explain:
      "Paste this entire line. The temporary Bash installs a handler and sends TERM to its own PID. The handler prints a message and exits successfully. The parent shell then prints the status.",
    cmd: 'bash -c \'trap "echo received; exit 0" TERM; kill -TERM "$$"\'\necho "$?"',
    result: "received\n0",
    check:
      "Explain the difference between the signal delivered to the child and the exit status its parent collected. For this week’s checkpoint, compare fork, exec, join and wait in your notes.",
    fix: "Keep the outer single quotes and bash -c so the temporary shell expands its own PID. Do not run the inner kill command separately.",
    q: "What does the parent collect in this example?",
    choices: [
      "A copy of the child’s variables",
      "A new thread",
      "The exit status chosen by the handler",
    ],
    answer: 2,
    why: "The handler chooses exit 0, which the parent sees as success.",
    time: "15 min",
  },
  {
    name: "Virtual memory",
    intro: "Explore a live process’s memory map and separate code from data.",
    title: "What is a pointer pointing at?",
    body: "A pointer in a C program holds a virtual address. Hardware uses page tables set up by Linux to translate that address into a physical location and enforce permissions. Two processes can use the same address for different data.",
    topic: "Read a memory map",
    detail:
      "Linux exposes process information through /proc. Each line in maps describes an address range, permissions and sometimes a backing file. r means read, w means write, x means execute and p means private.",
    task: "Find your shell’s stack",
    explain:
      "Bash expands $$ to its PID. head shows the first mappings. grep -F searches for a literal label. The stack holds call information and many local variables.",
    cmd: "head -n 3 /proc/$$/maps\ngrep -F '[stack]' /proc/$$/maps",
    result:
      "55...-55... r--p ... /usr/bin/bash\n55...-55... r-xp ... /usr/bin/bash\n55...-55... r--p ... /usr/bin/bash\n7f...-7f... rw-p ... [stack]",
    check:
      "Compare executable code with the writable stack. Addresses vary. Which mapping lets you change a byte?",
    fix: "Use Linux Bash. If your environment restricts /proc, inspect the sample map here.",
    q: "What does rw-p permit?",
    choices: ["Read and execute", "Read and write", "Write and execute"],
    answer: 1,
    why: "The x position is empty. This private range is readable and writable.",
    time: "20 min",
  },
  {
    name: "Pages and faults",
    intro: "Distinguish reserved address space from memory resident in RAM.",
    title: "Does every address use RAM?",
    body: "Linux manages memory in chunks called pages. A process can reserve virtual addresses before it needs physical memory. When it touches a missing page, the CPU triggers a page fault. Linux can often supply the page and retry the instruction.",
    topic: "A fault can be normal",
    detail:
      "An invalid access may lead to SIGSEGV, a signal indicating a memory access violation. A valid first access can instead allocate a page. VmSize includes virtual mappings. VmRSS estimates the part currently resident in RAM, including shared pages.",
    task: "Compare two totals",
    explain:
      "getconf reports the base page size in bytes. grep -E matches either of two labels in the shell’s status file.",
    cmd: "getconf PAGESIZE\ngrep -E '^(VmSize|VmRSS):' /proc/$$/status",
    result: "4096\nVmSize:    11892 kB\nVmRSS:      5312 kB",
    check:
      "Divide 16,384 by your page size. With 4,096-byte pages, four pages cover that much aligned data. Which total describes what is in RAM?",
    fix: "If you see no totals, keep the parentheses inside single quotes and use uppercase RSS.",
    q: "What can happen on a valid first access to a missing page?",
    choices: [
      "Linux supplies the page and retries",
      "All processes exit",
      "All files load into RAM",
    ],
    answer: 0,
    why: "The fault lets Linux satisfy the mapping before the instruction runs again.",
    time: "20 min",
  },
  {
    name: "Files and inodes",
    intro: "Give one file two names and see what happens to its contents.",
    title: "What does a filename identify?",
    body: "A directory maps names to filesystem objects. On common Linux filesystems an inode records ownership, permissions and how to locate the data. Linux’s virtual filesystem gives programs a common interface across filesystems.",
    topic: "Follow a hard link",
    detail:
      "A hard link is another directory entry for the same inode. Writing through either name changes what you read through the other. Storage can be reclaimed once no names or open references keep the file alive.",
    task: "Compare two names",
    explain:
      "mktemp -d creates a fresh directory. ln creates the second name. ls -i prints inode numbers and >> appends a line.",
    cmd: 'cd "$(mktemp -d)"\necho first > original\nln original alias-name\nls -i original alias-name\necho second >> alias-name\ncat original\ncd ~/kernel-lab',
    result: "18321 alias-name  18321 original\nfirst\nsecond",
    check:
      "Find the matching inode numbers. A copy made with cp would have a separate inode and independent data.",
    fix: "If ln fails on a shared drive, repeat in Ubuntu with its normal /tmp directory.",
    q: "Why does original contain the second line?",
    choices: [
      "cat reads all files",
      "ln runs a background copier",
      "Both names refer to one inode",
    ],
    answer: 2,
    why: "A hard link adds a name for the same file.",
    time: "15 min",
  },
  {
    name: "Access permissions",
    intro: "Decode the mode bits that let Linux run your future /init program.",
    title: "Who can run a file?",
    body: "The basic mode bits describe permissions for the owner, group and everyone else. Linux checks permissions when a process opens or executes a file. Directories use execute permission for traversal.",
    topic: "Read three octal digits",
    detail:
      "Each digit combines read (4), write (2) and execute (1). For 755 the owner gets all three. Group and others can read and execute. The file also needs a valid executable format and any required interpreter.",
    task: "Make a script executable",
    explain:
      "Create a script whose first line selects its interpreter. Set 644 and inspect the mode, then add execute permission with 755. stat prints the symbolic bits.",
    cmd: "cd ~/kernel-lab\nprintf '#!/bin/sh\\necho ready\\n' > mode-demo.sh\nchmod 644 mode-demo.sh\nstat -c '%A' mode-demo.sh\nchmod 755 mode-demo.sh\nstat -c '%A' mode-demo.sh\n./mode-demo.sh",
    result: "-rw-r--r--\n-rwxr-xr-x\nready",
    check:
      "Compare the x positions. We will record 755 for /init inside the boot archive so Linux can start the program.",
    fix: "If you still see Permission denied, use a Linux home directory on a filesystem that allows execution.",
    q: "What does the final 5 in 755 allow others to do?",
    choices: ["Write only", "Read and execute", "Read and write"],
    answer: 1,
    why: "Five combines four for read and one for execute.",
    time: "15 min",
  },
  {
    name: "Devices and drivers",
    intro: "See how ordinary reads and writes reach a Linux driver.",
    title: "Why does /dev contain files?",
    body: "A device node identifies a device by type and two numbers. When you open it, Linux routes operations to a driver. Character devices support byte-oriented operations. Block devices expose storage in blocks.",
    topic: "Two software devices",
    detail:
      "Reading /dev/zero produces bytes with value zero. Writing to /dev/null discards data. Later /dev/console will give your guest a place to print using this same file interface.",
    task: "Read exactly eight bytes",
    explain:
      "ls -l shows a leading c for a character device. head -c limits the read. od prints decimal byte values. The last line discards its own output.",
    cmd: "ls -l /dev/null /dev/zero\nhead -c 8 /dev/zero | od -An -tu1\necho hidden > /dev/null",
    result:
      "crw-rw-rw- ... 1, 3 ... /dev/null\ncrw-rw-rw- ... 1, 5 ... /dev/zero\n   0   0   0   0   0   0   0   0",
    check:
      "Spot the major and minor numbers. Change 8 to 4 and predict the output. Keep the read bounded because /dev/zero can keep producing data.",
    fix: "If od rejects the flags, use head -c 8 /dev/zero | od -b to see octal bytes.",
    q: "Which file gives an endless stream of zero bytes when read?",
    choices: ["/dev/zero", "/dev/null", "/dev/console"],
    answer: 0,
    why: "The zero driver fills a read buffer with zeros. Reading /dev/null returns end of file.",
    time: "20 min",
  },
  {
    name: "Interrupts and I/O",
    intro:
      "Connect hardware events to the waiting threads you saw during scheduling.",
    title: "How does a waiting program wake up?",
    body: "When a thread sleeps waiting for input, a device can signal the CPU with an interrupt. A kernel handler acknowledges the event and arranges for processing. Once data is available, Linux can make the waiting thread runnable.",
    topic: "Interrupts and system calls",
    detail:
      "A system call begins with a program requesting work. A hardware interrupt can arrive during unrelated work. Devices may also be polled. The aggregate counter includes many sources, so one increase cannot identify a device.",
    task: "Sample kernel counters",
    explain:
      "The first number on the intr line of /proc/stat is a cumulative interrupt count. awk selects the line and prints its second field. Repeat after a delay.",
    cmd: "awk '$1==\"intr\" {print $2}' /proc/stat\nsleep 2\nawk '$1==\"intr\" {print $2}' /proc/stat",
    result: "120411\n121108",
    check:
      "Subtract the first reading from the second. The example increased by 697. Sketch how a terminal read, a device event and a scheduling decision can fit together.",
    fix: 'Some virtual environments expose partial counters. A flat reading is inconclusive. Check the line with grep "^intr " /proc/stat.',
    q: "Who decides when a newly runnable thread gets CPU time?",
    choices: ["The directory entry", "The compiler", "The scheduler"],
    answer: 2,
    why: "An event wakes a task and the scheduler chooses when it receives CPU time.",
    time: "15 min",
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
    fix: "If GCC is killed, try make -j1 bzImage to reduce memory use. For a missing header, revisit Day 2. Read the first error above the final make error. Repeating make reuses successful work.",
    q: "Which file will QEMU load as the kernel?",
    choices: [".config", "arch/x86/boot/bzImage", "Makefile"],
    answer: 1,
    why: "The bzImage contains the compressed kernel and startup code.",
  },
  {
    name: "Executable files",
    intro:
      "Look inside an executable to see what Linux needs before it can start a program.",
    title: "What happens after exec?",
    body: "Linux understands a binary file format called ELF. Its headers describe which parts of a file to map into memory and where execution starts. A dynamically linked program also names an interpreter that loads shared libraries.",
    topic: "Decide what to put in the guest",
    detail:
      "Ubuntu supplies a dynamic loader and many libraries. Our guest will have almost no files. A static build includes the library code our hello program needs, so it can start without that loader. The larger file buys a simpler filesystem.",
    task: "Compare two ELF programs",
    explain:
      "Use the Day 4 source. If you skipped that lab, run it now. readelf -l lists program headers. grep keeps the interpreter entry and || prints a message when no entry matches.",
    cmd: 'cd ~/kernel-lab\ngcc hello.c -o dynamic-hello\ngcc -static hello.c -o static-hello\nls -lh dynamic-hello static-hello\nreadelf -l dynamic-hello | grep INTERP\nreadelf -l static-hello | grep INTERP || echo "No interpreter"',
    result:
      "... 16K ... dynamic-hello\n... 762K ... static-hello\n  INTERP ...\nNo interpreter",
    check:
      "Confirm both builds succeeded before interpreting the output. The static executable should be larger. Which one would you put alone in a guest?",
    fix: "If the static build cannot find libc, install libc6-dev in Ubuntu. Missing readelf means you need binutils. Both normally come with the Day 2 toolchain.",
    q: "A dynamic file exists but its loader is absent. What can happen?",
    choices: [
      "Linux silently builds a loader",
      "The program can fail to start",
      "Linux always uses the host loader",
    ],
    answer: 1,
    why: "The guest needs the named interpreter inside its own filesystem.",
    time: "20 min",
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
    name: "Read a boot log",
    intro:
      "Capture the transition from kernel startup to your first user process.",
    title: "Which stage reached the console?",
    body: "Linux starts by setting up memory management, scheduling and drivers. Once it can unpack the initial filesystem and launch /init, your C program can run. A log can help separate an early startup failure from a problem inside the program.",
    topic: "Keep a record of the first boot",
    detail:
      "The kernel’s version banner identifies the image. A line announcing /init marks an attempt to start it. Your greeting confirms user code actually ran. The shutdown message is a separate clue about what happened afterward.",
    task: "Save and filter the serial stream",
    explain:
      "The shell merges standard error into standard output with 2>&1. tee displays the stream and saves a copy, replacing first-boot.log. grep -nE finds selected messages and adds line numbers.",
    cmd: "cd ~/kernel-lab\nqemu-system-x86_64 -m 512M -nic none -nographic -no-reboot \\\n  -kernel linux-6.12.30/arch/x86/boot/bzImage \\\n  -initrd initramfs.cpio -append \"console=ttyS0\" 2>&1 | tee first-boot.log\ngrep -nE 'Linux version|Run /init|Hello from Linux|Power down' first-boot.log",
    result:
      "1:Linux version 6.12.30-mykernel ...\n310:Run /init as init process\n311:Hello from Linux 6.12.30-mykernel!\n312:reboot: Power down",
    check:
      "Line numbers and wording vary. In your notes label each line as kernel or user output. Look for the greeting even when other messages are missing.",
    fix: "If the guest stalls, use Ctrl+A then X. Inspect tail -n 25 first-boot.log. A missing init points back to Day 25. A blank log calls for checking the serial options on Day 26.",
    q: "Which line confirms that user code ran?",
    choices: ["Linux version", "Run /init as init process", "Hello from Linux"],
    answer: 2,
    why: "Only the C program prints that greeting. An attempt to start it could still fail.",
    time: "20 min",
  },
  {
    name: "Prove PID 1",
    intro:
      "Make your guest report the identity of its first process without rebuilding Linux.",
    title: "What is special about init?",
    body: "The first user program starts as process 1. On a full system it usually starts services and reaps orphaned children. Your tiny init has one job and requests power off. Linux treats an unexpected exit of its initial PID 1 as fatal.",
    topic: "Change only user space",
    detail:
      "The guest image and initial filesystem are separate inputs. Adding a getpid call changes the C executable. Repack the archive and keep the same kernel. Never execute the power-off program directly on the host.",
    task: "Add a line to the greeting",
    explain:
      "sed inserts a printf before fflush in the Day 25 source and writes a separate file. Casting to long matches %ld. The archive list still reads the executable named init. Stop if any build command fails.",
    cmd: 'cd ~/kernel-lab\nsed \'/fflush(stdout)/i\\    printf("Guest PID %ld\\\\n", (long)getpid());\' init.c > pid-init.c\ngcc -static -o init pid-init.c\nlinux-6.12.30/usr/gen_init_cpio files.txt > initramfs.cpio\nqemu-system-x86_64 -m 512M -nic none -nographic -no-reboot \\\n  -kernel linux-6.12.30/arch/x86/boot/bzImage \\\n  -initrd initramfs.cpio -append "console=ttyS0"',
    result:
      "Hello from Linux 6.12.30-mykernel!\nGuest PID 1\nreboot: Power down",
    check:
      "Compare the guest PID to the host shell PID from Day 8. Explain why the new line appeared even though you never invoked make for the kernel.",
    fix: "If the line is absent, run grep getpid pid-init.c. Check that you used the original init.c, rebuilt init and regenerated the archive from the same directory.",
    q: "Which input changed on this boot?",
    choices: ["The initial filesystem", "The kernel image", "The host kernel"],
    answer: 0,
    why: "The new executable is inside initramfs.cpio. You reused the same bzImage.",
    time: "25 min",
  },
  {
    name: "Rebuild Linux",
    intro:
      "Change the kernel’s release label while keeping your guest program fixed.",
    title: "What does an incremental build reuse?",
    body: "make tracks dependencies so a build can reuse existing object files. A changed release label affects generated headers and parts of the image. The build decides what must run again. Keep the previous boot log for comparison.",
    topic: "Control one variable",
    detail:
      "Yesterday you changed user space while keeping Linux fixed. Today change the kernel while reusing the archive. If the greeting changes and PID 1 stays the same, you have evidence about which component provided each value.",
    task: "Build a second image and boot it",
    explain:
      "This updates the lab image in place. Keep .config and change only LOCALVERSION. Wait for make to succeed, then launch QEMU from the parent folder and capture a second log.",
    cmd: 'cd ~/kernel-lab/linux-6.12.30\nscripts/config --set-str LOCALVERSION -second\nmake olddefconfig\nmake -j2 bzImage\nmake -s kernelrelease\ncd ~/kernel-lab\nqemu-system-x86_64 -m 512M -nic none -nographic -no-reboot \\\n  -kernel linux-6.12.30/arch/x86/boot/bzImage \\\n  -initrd initramfs.cpio -append "console=ttyS0" 2>&1 | tee second-boot.log',
    result:
      "6.12.30-second\n...\nHello from Linux 6.12.30-second!\nGuest PID 1\nreboot: Power down",
    check:
      "Compare the suffix with the one in first-boot.log. The uname call reads the release at runtime. Keep both logs for tomorrow.",
    fix: "If you see the old label, inspect grep LOCALVERSION linux-6.12.30/.config from the lab directory. Repeat the build and verify the image path. Use -j1 on a low-memory host.",
    q: "Why did the same init print a new release?",
    choices: [
      "tee changed the greeting",
      "uname queried the newly booted kernel",
      "PID 1 rewrote the archive",
    ],
    answer: 1,
    why: "The program gets its release string from the running kernel on each boot.",
    time: "20–60 min",
  },
  {
    name: "Verify your build",
    time: "20 min",
    intro:
      "Check the evidence from your first boot and learn how to repeat the build with a change.",
    title: "Prove which kernel ran",
    body: "Find the Hello line in the previous boot log. Its version came from the running guest. Compare that text with the release recorded in your source tree. Checking uname on the host alone won’t tell you what ran in QEMU.",
    topic: "Explain your results",
    detail:
      "Write a report in My notes. Trace the guest from bzImage to /init to the write on descriptor 1. Explain why changing init affected the PID display, why changing Linux affected the greeting and why neither changed your host.",
    task: "Check both boots against the build",
    explain:
      "Run these on the host after QEMU exits. The first prints the guest build label. The second prints the host release you saw in Day 1.",
    cmd: "cd ~/kernel-lab/linux-6.12.30\nmake -s kernelrelease\nuname -r\ngrep -H 'Hello from Linux' ../first-boot.log ../second-boot.log",
    result:
      "6.12.30-second\n6.8.0-52-generic\n../first-boot.log:Hello from Linux 6.12.30-mykernel!\n../second-boot.log:Hello from Linux 6.12.30-second!",
    check:
      "Check for a nonempty bzImage, two different guest releases, a second greeting matching the first line, and a clean power down. Your host release may differ from this example.",
    fix: "For missing logs, repeat Days 27–29 in order, starting with the -mykernel build from Days 22–23. If the greeting does not match, check the -kernel path and rebuild after changing the configuration. If the greeting is absent, repeat Days 25 and 26 before claiming a successful boot.",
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

export const months = [
  {
    title: "First boot",
    from: 0,
    to: 4,
    goal: "Boot your own Linux image and C init in QEMU.",
  },
  {
    title: "Systems programming",
    from: 4,
    to: 9,
    goal: "Measure CPU time and build a process launcher and synchronized handoff.",
  },
  {
    title: "Memory and I/O",
    from: 9,
    to: 13,
    goal: "Collect evidence about page faults, descriptor lifetime and event-driven I/O.",
  },
  {
    title: "Inside Linux",
    from: 13,
    to: 17,
    goal: "Trace startup, test a private kernel change and prepare an upstream checkout.",
  },
  {
    title: "Testing and regressions",
    from: 17,
    to: 21,
    goal: "Write kernel and user-space tests and bisect a regression.",
  },
  {
    title: "Contributing upstream",
    from: 21,
    to: 26,
    goal: "Review documentation, revise a patch series and defend a contribution proposal.",
  },
];
export const monthFor = (week: number) =>
  months.findIndex((m) => week >= m.from && week < m.to);
export const modules = [
  "Foundations",
  "Processes & threads",
  "Memory & I/O",
  "Build & boot",
  ...advanced.map((w) => w.title),
].map((title, k) => ({ title, start: k * 7, end: (k + 1) * 7 }));
export const lessons = [
  ...foundation,
  ...advanced.flatMap((w, j) =>
    w.rows.map((r, t) => {
      const i = (j + 4) * 7 + t + (j === 0 ? 2 : 0);
      const answer = (i * 31 + Math.floor(i / 5) + r.q.length) % 2;
      const build =
        r.cmd.includes("kunit.py run --arch") ||
        r.cmd.includes("make -j2 bzImage") ||
        r.cmd.includes("git clone");
      return {
        name: r.name,
        time: build ? "45–90 min" : r.cmd.length > 310 ? "45 min" : "25 min",
        intro: r.body.split(". ")[0].replace(/\.$/, "") + ".",
        title: r.q,
        body: r.body.split(". ").slice(1).join(". ") || r.body,
        topic: "Week " + (j + 5) + " · " + w.title,
        detail: w.focus,
        task: r.name,
        explain:
          r.body +
          " Run the lines in order in Bash. Start in " +
          w.path +
          " and keep your files between lessons. Inspect each command before moving on.",
        cmd: "cd " + w.path + "\n" + r.cmd,
        result: r.result,
        check: r.check,
        fix: w.fix,
        q: r.q,
        choices: answer ? [r.bad, r.good] : [r.good, r.bad],
        answer,
        why: r.body,
      };
    }),
  ),
];
export function objective(i: number) {
  return advanced[Math.floor(i / 7) - 4]?.deliver;
}
export function level(i: number) {
  return i < 28
    ? "Beginner"
    : i < 91
      ? "Intermediate"
      : i < 147
        ? "Advanced"
        : "Contributor";
}

export const moduleFor = (i: number) =>
  modules.findIndex((m) => i >= m.start && i < m.end);
Object.assign(terms, {
  Process:
    "A running instance of a program with an ID and its own view of memory.",
  PID: "The number Linux assigns to a process.",
  Thread:
    "One flow of execution in a process. Threads can share data but have separate stacks.",
  Scheduler: "Kernel code that selects which runnable thread gets CPU time.",
  Mutex:
    "A lock that allows only one thread at a time into a protected section.",
  "Race condition":
    "A problem where timing between tasks can change the outcome.",
  Signal: "A notification delivered to a process or thread, such as SIGINT.",
  "File descriptor":
    "A small number in a process that refers to an open resource.",
  Pipe: "A channel that passes bytes from a writer to a reader.",
  "Virtual memory":
    "A process’s view of addresses, mapped to physical memory by hardware and Linux.",
  Page: "A fixed-size unit of memory mapping.",
  "Page fault":
    "An event that transfers control to the kernel when an access cannot proceed with the current mapping.",
  Inode:
    "A filesystem object recording file metadata and where to find its data.",
  Driver: "Code that lets the kernel operate a device.",
  Interrupt:
    "An event that can divert a CPU to a handler, for example when hardware needs attention.",
  ELF: "Executable and Linkable Format, the layout used by Linux for many programs and libraries.",
  fork: "Creates a child process that starts with a copy of the parent’s state.",
  exec: "Replaces the current program while retaining its process ID.",
  "Exit status":
    "A number the parent collects when a program finishes. Zero usually indicates success.",
  Stack: "Memory used for function calls and local data in a thread.",
  RAM: "Working memory where a computer keeps data it is actively using.",
  CPU: "The processor that runs program instructions.",
});

Object.assign(terms, {
  KUnit:
    "A Linux framework for testing kernel functions and behavior inside a kernel.",
  kselftest:
    "The kernel’s collection of tests run from user space, often to exercise interfaces exposed by the running kernel.",
  UAPI: "The interface the kernel exposes to user-space programs.",
  Regression:
    "A behavior that worked on an earlier revision and now fails under comparable conditions.",
  Bisect:
    "A Git search that repeatedly selects a revision between known working and failing endpoints.",
  Worktree:
    "A separate directory checked out from the same Git repository, with its own index and working files.",
  "Patch series":
    "An ordered group of related commits prepared for review together.",
  DCO: "Developer’s Certificate of Origin. Read the exact terms in your checkout’s submitting-patches guide before adding a personal sign-off.",
  Maintainer:
    "Someone responsible for a part of Linux who helps review, coordinate or integrate changes.",
  MAINTAINERS:
    "The source-tree file that connects paths to maintainers, reviewers, lists and trees.",
  Upstream:
    "The project or development tree where shared changes are reviewed and integrated.",
  Kbuild: "Makefile rules and scripts used to build Linux.",
  Kconfig:
    "The language and tools for expressing kernel features, dependencies and configuration choices.",
  Errno:
    "The error number set by many C library calls on failure. Read it only when the documented return value indicates failure.",
  ABI: "The binary contract between two components, including layouts, calling conventions and the behavior exposed to compiled programs.",
  Futex:
    "A Linux mechanism that lets a program wait on or wake threads using a word in shared memory.",
  VFS: "Virtual filesystem, the common interface Linux uses to handle files across filesystem implementations.",
  Oracle:
    "A repeatable test that classifies an observation as passing or failing.",
  KTAP: "Kernel Test Anything Protocol, a structured format for Linux test output.",
  Reproducer:
    "A minimal example with the inputs and steps needed to observe a specific behavior.",
  Diff: "A description of changes between versions. A hunk groups nearby changes with context.",
  SPDX: "A standard notation for identifying the license of a source file. Follow the applicable license and local conventions.",
  Trace: "A record of events observed during one execution.",
  "Open file description":
    "The kernel object containing file status flags and a current offset. Duplicated descriptors can share it.",
  Branch: "A movable name for a line of development in Git.",
  Commit: "A Git snapshot with an explanation, author and parent history.",
  HEAD: "Git’s current checkout, usually referring to a branch tip.",
  Base: "The exact source revision against which you prepared and tested a change.",
  "Staging area":
    "Git’s index, the proposed snapshot for the next ordinary commit.",
  Toolchain:
    "The compiler, linker and related programs used to turn source code into executable files.",
});
