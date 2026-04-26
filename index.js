require("dotenv").config();
const Discord = require("discord.js");
const crypto = require("crypto");
const chalk = require("chalk");
const { CommandCooldown, msToMinutes } = require("discord-command-cooldown");
const ms = require("ms");
const paypal = require("paypal-rest-sdk");
const { Database, MongoDriver, JSONDriver } = require("st.db");


const {
  Intents,
  Collection,
  Client,
  GuildMember,
  MessageActionRow,
  WebhookClient,
  MessagePayload,
  GatewayIntentBits,
  MessageSelectMenu,
  Modal,
  MessageEmbed,
  MessageButton,
  MessageAttachment,
  Permissions,
  TextInputComponent
} = require("discord.js");

const ownerID = "1133695131153862756";
const userowner = "1133695131153862756";


const client = new Discord.Client({
  intents: 0x31feff,
  partials: ["MESSAGE", "CHANNEL", "REACTION"],
  allowedMentions: {
    parse: ["everyone", "roles", "users"],
    repliedUser: true
  }
});
client.on('ready', async () => {
  console.log(chalk.yellow(`${client.user.tag} is ready`));
  client.user.setPresence({
    status: 'dnd',
    activities: [{
      name: 'allord 3mk',
      type: 'STREAMING'
    }]
  });
});

require("./SlashCommands/SlashCommand.js")(client, chalk);
const options = { driver: new JSONDriver('./database/database.json') };
const options2 = { driver: new JSONDriver('./database/Tickets.json') };
const options3 = { driver: new JSONDriver('./database/TicketCount.json') };
const options4 = { driver: new JSONDriver('./database/Points.json') };
const options5 = { driver: new JSONDriver('./database/ClosedTicket.json') };
const db = new Database(options);
const dbTickets = new Database(options2);
const TC = new Database(options3);
const dbpoint = new Database(options4);
const dbCloseTicket = new Database(options5);
const settings = require("./config/settings.js");
const app = require("./function/Express.js")(settings.port, chalk);
const prefix = settings.prefix;
module.exports = {
  app,
  client,
  db,
  prefix,
  dbpoint,
  dbCloseTicket,
  dbTickets,
  TC,
  settings
};


const initializeCommands = require("./function/commands.js");
initializeCommands();
app.set("view engine", "ejs");
app.set("views", "./views");
const logAndReturn = (error) => console.log(error);
process.on('unhandledRejection', logAndReturn);
process.on('uncaughtException', logAndReturn);
process.on('multipleResolves', logAndReturn);
process.on('uncaughtExceptionMonitor', logAndReturn);

client.login(process.env.TOKEN);



