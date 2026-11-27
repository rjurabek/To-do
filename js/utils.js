export class Utils {
    generatePass() {
        let chars =
            "1234567890abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ@#$&";
        let passLength = 6;
        let password = "";

        for (let i = 0; i < passLength; i++)
            password += chars[Math.floor(Math.random() * chars.length)];
        return password;
    }
}