const { Client, GatewayIntentBits, MessageActionRow, Modal, TextInputComponent, MessageEmbed, Permissions, MessageButton } = require('discord.js');
const { client, db, settings } = require('../../index');
const config = require('../../config/settings');  
const fs = require('fs');
const path = require('path');

const scamDBPath = path.join(__dirname, '../../database/scamdb.json');  

