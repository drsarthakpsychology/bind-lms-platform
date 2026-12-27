/** What is left of private files in the app's cache goes at a real sign-out. */
const mockGone: string[] = [];
jest.mock("expo-file-system", () => {
  class Thing {
    name: string;
    constructor(name: string) {
      this.name = name;
    }
    delete() {
      mockGone.push(this.name);
    }
  }
  class File extends Thing {}
  class Directory extends Thing {
    list() {
      return [new File("Answers.csv"), new File("paper-x.pdf"), new File("pdfpages-1-0-900.png"), new File("my-data.html"), new File("keep.db"), new Directory("DocumentPicker"), new Directory("image_cache")];
    }
  }
  return { File, Directory, Paths: { cache: "cache" } };
});
jest.mock("@/lib/real-sign-out", () => ({ onRealSignOut: jest.fn() }));

import { clearCacheFiles } from "@/lib/cache-clean";
import { onRealSignOut } from "@/lib/real-sign-out";

it("removes lists, PDFs and their pages and picked copies, and nothing else", () => {
  expect(onRealSignOut).toHaveBeenCalledWith(clearCacheFiles);
  clearCacheFiles();
  expect(mockGone).toEqual(["Answers.csv", "paper-x.pdf", "pdfpages-1-0-900.png", "my-data.html", "DocumentPicker"]);
});
