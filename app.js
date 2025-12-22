const readline = require("readline/promises");
const fs = require("fs").promises;
function print(res) {
  console.log(res);
}
function printtype(res) {
  console.log(typeof res);
}
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

class jsonMessage {
  constructor(message, senderName, senderNumber, receiverNumber) {
    (this.name = senderName),
      (this.number = senderNumber),
      (this.receiverNumber = receiverNumber),
      (this.message = message);
  }
  static async loadmessage() {
    try {
      const mssg = await fs.readFile("message.json", "utf-8");
      const msg = JSON.parse(mssg);
      return msg;
    } catch (err) {
      print(err);
      throw " error in message loading";
    }
  }
  static async addmessage(chat, chosen, curUser) {
    try {
      let obj = new jsonMessage(chat, curUser.name, curUser.number, chosen);
      const w = await fs.readFile("message.json", "utf-8");
      const arr = JSON.parse(w);
      arr.push(obj);
      await fs.writeFile("message.json", JSON.stringify(arr, 0));
    } catch (err) {
      print("Error in addmessage ", err);
    }
  }
}
class Users {
  constructor(name, number, password) {
    (this.name = name), (this.number = number), (this.password = password);
  }

  static async loadUsers() {
    try {
      const data = JSON.parse(await fs.readFile("user.json", "utf-8"));
      return data;
    } catch (error) {
      console.log(error);
    }
  }
  static async adduser() {
    try {
      const name = await rl.question("Enter your name :");
      const phone = await rl.question("Enter your number :");
      const password = await rl.question("Enter password :");
      if (!/^\d{10}$/.test(phone)) throw "Invalid Phone Number";
      let obj = new Users(name, phone, password);
      let data = await fs.readFile("user.json", "utf-8");
      let P_Data = JSON.parse(data);
      let isuser = P_Data.find((u) => u.number === phone);
      // print("Inside Add user")
      //print(isuser)
      if (isuser === undefined) {
        P_Data.push(obj);
        await fs.writeFile("user.json", JSON.stringify(P_Data, 0));
        print("User aded successfully");
      } else {
        print("User Already exists");
      }
    } catch (err) {
      console.log(err);
    }
  }
}

// async function loadUsers(){
//     try {
//         let data = await fs.readFile('user.json' ,'utf-8')
//         const users = JSON.parse(data);
//         return users;
//     }catch(err) {
//         print(err)
//     }
// }

async function login(users) {
  try {
    console.log("========== Welcome to My Chat Application =============");
    let s_flag = true;
    while (s_flag) {
      const action = await rl.question("(Sign In or Sign Up) : ");
      if (action.trim().toLowerCase().replace(/\s+/g, "") === "signin") {
        s_flag = false;
      } else if (action.trim().toLowerCase().replace(/\s+/g, "") === "signup") {
        await Users.adduser();
      } else {
        throw "Invalid Option";
      }
    }
    console.log("Please Log in to Cotinue service");
    const phone = await rl.question("Enter your number : ");
    const password = await rl.question("Enter password : ");
    users = await Users.loadUsers();
    //print(users.find((u) => u.number === phone && u.password === password ))
    let cur = users.find((u) => u.number == phone && u.password == password);
    if (cur) {
      print("login failed");
      throw "error in login";
    }
    //print("Login successfull")
    //rl.close();
    //console.clear()
    return cur;
  } catch (err) {
    print("login caused error", err);
    //throw "error in login";
  }
}

async function getContact(usr, message) {
  try {
    print("Inside get contact");
    let con = message.filter(
      (obj) => obj.number === usr.number || obj.receiverNumber === usr.number
    );
    let contNum = new Set(
      con.map((obj) =>
        obj.number === usr.number ? obj.receiverNumber : obj.number
      )
      //   if (obj.number === usr.number) {
      //     return obj.receiverNumber;
      //   }
      //   return obj.number;
      // })
    );
    //let res = new set(contNum);
    print(contNum);
    print(Object.prototype.toString.call(contNum));
    //console.clear()
    return contNum;
  } catch (err) {
    print("Error occured in getcontact function");
  }
}
async function showcontact(con) {
  try {
    console.clear();
    let contact = [...con];
    let users = await Users.loadUsers();
    contact.forEach((value, index) => {
      let cname = users.find((u) => u.number === value);
      print(`${index + 1} . Message ${cname.name}`);
    });
    let chat = await rl.question(
      "(Who you wan to chat (Enter serial number) or New for new chat) : "
    );
    //print()
    if (chat === "logout") {
      return "logout";
    } else if (chat.trim().toLowerCase() == "new") {
      let newUser = await rl.question("(Enter new Number) : ");
      print(newUser);
      return newUser;
    }
    return contact[chat - 1];
  } catch (err) {
    console.log("Error in show content", err);
  }
}
async function personalchat(chosen, messages, curUser) {
  try {
    console.clear();
    print(`Entered personal chat with ${chosen}`);
    let users = await Users.loadUsers();
    let chosenUser = users.find((u) => chosen === u.number);
    if (!chosenUser) {
      throw "New User not found";
    }
    let perMess = messages.filter((e) => {
      return (
        (e.number === curUser.number && e.receiverNumber === chosen) ||
        (e.number === chosen && e.receiverNumber === curUser.number)
      );
    });
    //print()
    perMess.forEach((obj) => {
      print(`${obj.name} :  ${obj.message}`);
    });
    let decide = await rl.question("(Enter a Message or exit ) : ");
    return decide;
  } catch (err) {
    print("error in personalchat", err);
  }
}

//const addmessage = new Promise((resolve, reject) => {});

// async function main() {
//   try {
//     let users = await Users.loadUsers();
//     let curUser = await login(users);
//     let mainflag = true;
//     while (mainflag) {
//       let message = await jsonMessage.loadmessage();
//       let contact = await getContact(curUser, message);
//       let chosen = await showcontact(contact);
//       if (chosen === "logout") {
//         mainflag = false;
//       } else {
//         let flag = true;
//         while (flag) {
//           //console.clear()
//           let newmessage = await loadmessage();
//           print(chosen);
//           let chat = await personalchat(chosen, newmessage, curUser);
//           if (chat === "exit") {
//             flag = false;
//           } else {
//             await addmessage(chat, chosen, curUser);
//           }
//         }
//       }
//     }
//   } catch (err) {
//     print("error in main function",err);
//   } finally {
//     rl.close();
//   }
// }
//main();

Users.loadUsers()
  .then((users) => login(users))
  .then((curuser) => {
    let main_flag = true;

    function homepage() {
      if (!main_flag) {
        rl.close();
        return;
      }

      jsonMessage
        .loadmessage()
        .then((msg) => getContact(curuser, msg))
        .then((contact) => showcontact(contact))
        .then((chosen) => {
          if (
            typeof chosen === "string" &&
            chosen.trim().toLowerCase().replace(/\s+/g, "") === "logout"
          ) {
            throw "LOGOUT";
          }

          let inner_flag = true;

          function inner_page() {
            if (!inner_flag) {
              homepage(); // go back to homepage
              return;
            }

            jsonMessage
              .loadmessage()
              .then((messages) => personalchat(chosen, messages, curuser))
              .then((chat) => {
                if (
                  typeof chat === "string" &&
                  chat.trim().toLowerCase() === "exit"
                ) {
                  inner_flag = false;
                  homepage();
                  return;
                }
                return jsonMessage
                  .addmessage(chat, chosen, curuser)
                  .then(() => inner_page());
              })
              .catch((err) => {
                console.log("Error in chat:", err);
                inner_flag = false;
                homepage();
              });
          }

          inner_page();
        })
        .catch((err) => {
          if (err === "LOGOUT") {
            console.log("Logged out successfully");
            main_flag = false;
            rl.close();
          } else {
            console.log("Error in homepage:", err);
          }
        });
    }

    homepage();
  })
  .catch((err) => {
    console.log("App error:", err);
    rl.close();
  });
