const os = require('os');

class NetworkUtils {
  /**
   * Get the local IP address of the device
   * @returns {string} Local IP address or 'localhost' if not found
   */
  getLocalIP() {
    const interfaces = os.networkInterfaces();
    
    for (const name of Object.keys(interfaces)) {
      const networkInterfaces = interfaces[name];
      if (networkInterfaces) {
        for (const netInterface of networkInterfaces) {
          if (netInterface.family === 'IPv4' && !netInterface.internal) {
            return netInterface.address;
          }
        }
      }
    }
    
    return 'localhost';
  }

  /**
   * Normalize an IP address so IPv4 clients compare equal whether Node reports
   * them as "192.168.1.250" or as the IPv4-mapped "::ffff:192.168.1.250".
   * @param {string} address - Raw address from socket.remoteAddress
   * @returns {string} Normalized address
   */
  normalizeIp(address) {
    if (!address) {
      return '';
    }
    return address.replace(/^::ffff:/i, '').trim();
  }

  /**
   * Check whether a socket comes from one of the allowed reader IPs.
   * An empty allow list means every address is accepted (legacy behaviour).
   * @param {object} socket - TCP socket object
   * @param {string[]} allowedIps - Allowed reader IPs
   * @returns {boolean} True if the connection may send tag reads
   */
  isAllowedReader(socket, allowedIps) {
    if (!allowedIps || allowedIps.length === 0) {
      return true;
    }
    const remote = this.normalizeIp(socket.remoteAddress);
    return allowedIps.some(ip => this.normalizeIp(ip) === remote);
  }

  /**
   * Format a client address for logging
   * @param {object} socket - TCP socket object
   * @returns {string} Formatted address string
   */
  formatClientAddress(socket) {
    return `${socket.remoteAddress}:${socket.remotePort}`;
  }
}

module.exports = new NetworkUtils();