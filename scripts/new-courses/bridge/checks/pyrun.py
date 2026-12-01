"""Run the Python code shown in a College Bridge course and compare it with the printed output.

run_lessons(course) executes every <pre class="code"> followed by <pre class="out"> in each lesson, in
order, in one namespace per lesson, inside a temporary folder (data-file blocks are written first).
Numbers in verified code and output are added to the course's allowed numbers."""
import contextlib, html, io, os, re, tempfile

NUM = re.compile(r"\d[\d,]*(?:\.\d+)?")
PAIR = re.compile(r'<pre class="code"( data-file="([^"]+)")?>(.*?)</pre>(<pre class="out">(.*?)</pre>)?', re.S)


def unhtml(s):
    s = re.sub(r"<br\s*/?>", "\n", s)
    s = re.sub(r"<[^>]+>", "", s)
    return html.unescape(s).replace(" ", " ")


def run(src, ns=None):
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        try:
            exec(compile(src, "<lesson>", "exec"), {} if ns is None else ns)
        except Exception as e:
            print(f"{type(e).__name__}: {e}")
    return buf.getvalue().rstrip("\n")


def allow_numbers(course, s):
    for t in NUM.findall(s):
        t = t.rstrip(",")
        if t:
            course.allow(t)


def run_lessons(course):
    start, ran = os.getcwd(), 0
    for k, lesson in enumerate(course.L):
        blobs = [s["t"] for s in lesson["steps"]] + [lesson["deeper"]["hands"]["t"], lesson["deeper"]["concept"]["t"]]
        with tempfile.TemporaryDirectory() as tmp:
            os.chdir(tmp); ns = {}
            try:
                for blob in blobs:
                    for m in PAIR.finditer(blob):
                        fname, src, out = m.group(2), unhtml(m.group(3)), m.group(5)
                        allow_numbers(course, src)
                        if fname:
                            open(fname, "w", encoding="utf-8").write(src + "\n"); continue
                        if out is None:
                            try:
                                compile(src, "<lesson>", "exec")
                            except SyntaxError as e:
                                course.fails.append(f"L{k + 1}: code doesn't compile: {e}")
                            continue
                        want = unhtml(out); got = run(src, ns); ran += 1; allow_numbers(course, want)
                        course.check(got == want, f"L{k + 1}: output differs\n   code: {src!r}\n   want: {want!r}\n   got:  {got!r}")
            finally:
                os.chdir(start)
    return ran


def ask(course, src, want, where):
    got = run(src); allow_numbers(course, src); allow_numbers(course, got)
    course.check(got == want.replace("−", "-"), f"{where}: {src!r} gives {got!r}, expected {want!r}")
