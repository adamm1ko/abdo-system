const { Modal, TextInputComponent, MessageActionRow, MessageSelectMenu, MessageEmbed } = require('discord.js');
const { client, settings } = require('../../index'); // Adjust the path as necessary

// Handling the 'setup-info' command
client.on('messageCreate', async message => {
    if (message.content.startsWith(settings.prefix + 'setup-info')) {
        if (!message.member.roles.cache.has(settings.Admins.DiscordLeder)) {
            return message.reply("You do not have permission to use this command.");
        }

        const embed = new MessageEmbed()
            .setTitle('اختيارات المعلومات')
            .setDescription(
                `**لرؤية معلومات الرتب العامة اختار الرتب العامة\n` +
                ` لرؤية معلومات الرتب النادرة اختار الرتب النادرة\n` +
                ` لرؤية معلومات الرومات الخاصة اختار الرومات الخاصة\n` +
                ` لرؤية معلومات الاعلانات اختار الاعلانات\n` +
                ` لرؤية معلومات المنشورات المميزة اختار المنشورات المميزة\n` +
                ` لرؤية معلومات الاضافات اختار الاضافات**`
            )
            .setColor('#00FF00');

        const selectMenu = new MessageSelectMenu()
            .setCustomId('info_select')
            .setPlaceholder('اختر نوع المعلومات')
            .addOptions([
                { label: 'رتب عامة', value: 'general_roles' },
                { label: 'رتب نادرة', value: 'rare_roles' },
                { label: 'اعلانات', value: 'announcements' },
                { label: 'منشورات', value: 'posts' },
                { label: 'رومات خاصة', value: 'private_rooms' },
                { label: 'اضافات', value: 'additions' }
            ]);

        const row = new MessageActionRow().addComponents(selectMenu);

        try {
            await message.reply({ embeds: [embed], components: [row] });
        } catch (err) {
            console.error("An error occurred:", err);
            message.reply("An error occurred while executing the command. Please check the console for more details.");
        }
    }
});

// Handling the select menu interaction for 'setup-info'
client.on('interactionCreate', async interaction => {
    if (interaction.isSelectMenu() && interaction.customId === 'info_select') {
        const infoType = interaction.values[0];

        let description;
        switch (infoType) {
            case 'general_roles':
                description = settings.AboutServer.InfoRoles;
                break;
            case 'rare_roles':
                description = settings.AboutServer.InfoRolesnadra;
                break;
            case 'announcements':
                description = settings.AboutServer.InfoAds;
                break;
            case 'posts':
                description = settings.AboutServer.InfoManshorat;
                break;
            case 'private_rooms':
                description = settings.AboutServer.InfoPrivateRooms;
                break;
            case 'additions':
                description = settings.AboutServer.InfoMore;
                break;
            default:
                description = 'نوع المعلومات غير معروف';
                break;
        }

        // Create the ephemeral embed with the selected information
        const embed = new MessageEmbed()
            .setTitle('معلومات')
            .setDescription(description)
            .setColor('#00FFFF');

        // Send the ephemeral message
        await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    // Handling the 'set-info' command to update information
    if (interaction.isSelectMenu() && interaction.customId === 'set_info_select') {
        const infoType = interaction.values[0];
        
        // Store the type of info for later use in the modal
        interaction.user.tempInfoType = infoType;

        const modal = new Modal()
            .setCustomId('set_info_modal')
            .setTitle('تحديث المعلومات')

        const newMessageInput = new TextInputComponent()
            .setCustomId('newMessageInput')
            .setLabel('ادخل الرسالة الجديدة')
            .setStyle('PARAGRAPH') // This is to allow multi-line text input
            .setRequired(true);

        const row = new MessageActionRow().addComponents(newMessageInput);
        modal.addComponents(row);

        // Show the modal to the user
        await interaction.showModal(modal);
    }

    // Handling modal submission for updating information
    if (interaction.isModalSubmit() && interaction.customId === 'set_info_modal') {
        const newMessage = interaction.fields.getTextInputValue('newMessageInput');
        const infoType = interaction.user.tempInfoType;

        // Update the corresponding setting in the config
        switch (infoType) {
            case 'general_roles':
                settings.AboutServer.InfoRoles = newMessage;
                break;
            case 'rare_roles':
                settings.AboutServer.InfoRolesnadra = newMessage;
                break;
            case 'announcements':
                settings.AboutServer.InfoAds = newMessage;
                break;
            case 'posts':
                settings.AboutServer.InfoManshorat = newMessage;
                break;
            case 'private_rooms':
                settings.AboutServer.InfoPrivateRooms = newMessage;
                break;
            case 'additions':
                settings.AboutServer.InfoMore = newMessage;
                break;
            default:
                return interaction.reply('نوع المعلومات غير معروف');
        }

        // Respond to the user to confirm the update
        await interaction.reply('تم تحديث الرسالة بنجاح!');
    }
});

// Handling the 'set-info' command
client.on('messageCreate', async message => {
    if (message.content.startsWith(settings.prefix + 'set-info')) {
        if (!message.member.roles.cache.has(settings.Admins.DiscordLeder)) {
            return message.reply("You do not have permission to use this command.");
        }

        const embed = new MessageEmbed()
            .setTitle('اختيارات لتحديث المعلومات')
            .setDescription('اختر نوع المعلومات التي ترغب في تعديلها:')
            .setColor('#00FF00');

        const selectMenu = new MessageSelectMenu()
            .setCustomId('set_info_select')
            .setPlaceholder('اختر نوع المعلومات')
            .addOptions([
                { label: 'رتب عامة', value: 'general_roles' },
                { label: 'رتب نادرة', value: 'rare_roles' },
                { label: 'اعلانات', value: 'announcements' },
                { label: 'منشورات', value: 'posts' },
                { label: 'رومات خاصة', value: 'private_rooms' },
                { label: 'اضافات', value: 'additions' }
            ]);

        const row = new MessageActionRow().addComponents(selectMenu);

        try {
            await message.reply({ embeds: [embed], components: [row] });
        } catch (err) {
            console.error("An error occurred:", err);
            message.reply("An error occurred while executing the command. Please check the console for more details.");
        }
    }
});