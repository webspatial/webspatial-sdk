const fs = require('fs')
process.argv.slice(1).forEach(file => {
  if (fs.existsSync(file)) {
    const size = fs.statSync(file).size
    if (size >= 2097152) {
      console.error(`Error: ${file} is 2MB or larger`)
      process.exit(1)
    }
  }
})
