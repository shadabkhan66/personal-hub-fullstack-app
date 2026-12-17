const appendReadableTimestamp = (originalName: string): string => {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');

  // Date parts (Local time; use getUTCFullYear(), etc. if you prefer UTC)
  const year = now.getFullYear();
  const month = pad(now.getMonth() + 1); // Months are 0-indexed
  const day = pad(now.getDate());

  // Time parts
  const hours = pad(now.getHours());
  const minutes = pad(now.getMinutes());
  const seconds = pad(now.getSeconds());

  // Format: YYYY_MM_DD__HH_MM_SS (change underscores to hyphens if preferred)
  const timestamp = `${year}_${month}_${day}__${hours}_${minutes}_${seconds}`;

  const lastDotIndex = originalName.lastIndexOf('.');
  if (lastDotIndex === -1) {
    return `${originalName}_${timestamp}`;
  }

  const name = originalName.substring(0, lastDotIndex);
  const ext = originalName.substring(lastDotIndex);

  return `${name}_${timestamp}${ext}`;
};

// Test cases
const testFiles = [
  "resume.pdf",
  "project.final.v2.zip",
  "README"
];

console.log("--- Timestamp Output Test ---");
testFiles.forEach((file) => {
  console.log(`${file}  -->  ${appendReadableTimestamp(file)}`);
});
