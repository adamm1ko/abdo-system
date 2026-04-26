
const { Intents, Collection, Client, GuildMember, MessageActionRow, WebhookClient,MessagePayload, GatewayIntentBits, MessageSelectMenu, Modal, MessageEmbed,MessageButton, MessageAttachment, Permissions, TextInputComponent} = require('discord.js');

const { client, db ,dbTickets ,  settings} = require('../../index');

const Roles = require('../../config/Roles.js');  // Adjust the path as needed

const { createEmbed  } = require('../../function/function/Embed')



const hasRole = (interaction, roleId) => interaction.member.roles.cache.has(roleId);

// Handling the 'setup-info' command
client.on('messageCreate', async message => {
    if (message.content.startsWith(settings.prefix + 'setup-rules')) {
        if (!message.member.roles.cache.has(settings.Admins.DiscordLeder)) {
            return message.reply("You do not have permission to use this command.");
        }

        const embed = new MessageEmbed()
            .setTitle('اختيارات القوانين')
            .setDescription(
                `**لرؤية قوانين العامة اختار قوانين العامة\n` +
                ` لرؤية  قوانين الوساطه اختار  قوانين الوسطاه\n` +
                ` لرؤية قوانين القضاه اختار  قوانين قضاه\n` +
                ` لرؤية قوانين الاداره  اختار قوانين الاداره\n` +
                ` لرؤية قوانين البائعين اختار قوانين بائعين \n**`
            )
            .setColor('#00FF00');

        const selectMenu = new MessageSelectMenu()
            .setCustomId('rules_select')
            .setPlaceholder('اختر نوع القوانين')
            .addOptions([
                { label: 'قوانين عامة', value: 'general_rules' },
                { label: 'قوانين قضاه', value: 'kdaa_rules' },
                { label: 'قوانين وسطاء', value: 'wseet_rules' },
                { label: 'قوانين اداره', value: 'staff_rules' },
                { label: 'قوانين بائعين', value: 'seller_rules' }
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
    if (interaction.isSelectMenu() && interaction.customId === 'rules_select') {
        const rulesType = interaction.values[0];

        // Check permissions based on rules type



        if (rulesType === 'kdaa_rules' && !hasRole(interaction, settings.Admins.Kdaa)) {
            return interaction.reply({ content: 'You do not have permission to view these rules.', ephemeral: true });
        }
        if (rulesType === 'wseet_rules' && !hasRole(interaction, settings.Admins.Wseet)) {
            return interaction.reply({ content: 'You do not have permission to view these rules.', ephemeral: true });
        }
        if (rulesType === 'staff_rules' && !hasRole(interaction, settings.Admins.DiscordStaff)) {
            return interaction.reply({ content: 'You do not have permission to view these rules.', ephemeral: true });
        }
        // Utility function to check if the user has any role from the list

const hasAnyRole = (interaction, roleIds) => {

    return roleIds.some(roleId => interaction.member.roles.cache.has(roleId));

};

if (rulesType === 'seller_rules' && !hasAnyRole(interaction, Roles.RolesSellers)) {

    return interaction.reply({ content: 'You do not have permission to view these rules.', ephemeral: true });

}






        // Fetch the rules content based on rulesType
        let description;
        switch (rulesType) {
            case 'general_rules':
                description = settings.AboutServer.Rulesam;
                break;
            case 'kdaa_rules':
                description = settings.AboutServer.Ruleskdaa;
                break;
            case 'wseet_rules':
                description = settings.AboutServer.Ruleswaset;
                break;
            case 'staff_rules':
                description = settings.AboutServer.RulesStaff;
                break;
            case 'seller_rules':
                description = settings.AboutServer.Rulesseller;
                break;
            default:
                description = 'نوع القانون غير معروف';
                break;
        }

        // Create and send the embed
        const embed = new MessageEmbed()
            .setTitle('قوانين')
            .setDescription(description)
            .setColor('#00FFFF');

        await interaction.reply({ embeds: [embed], ephemeral: true });
    }
});

// Handling the 'set-info' command
client.on('messageCreate', async message => {
    if (message.content.startsWith(settings.prefix + 'set-rules')) {
        if (!message.member.roles.cache.has(settings.Admins.DiscordLeder)) {
            return message.reply("You do not have permission to use this command.");
        }

        const embed = new MessageEmbed()
            .setTitle('اختيارات لتحديث المعلومات')
            .setDescription('اختر نوع المعلومات التي ترغب في تعديلها:')
            .setColor('#00FF00');

        const selectMenu = new MessageSelectMenu()
            .setCustomId('set_rules_select')
            .setPlaceholder('اختر نوع المعلومات')
            .addOptions([
                { label: 'قوانين عامة', value: 'general_rules' },
                { label: 'قوانين قضاه', value: 'kdaa_rules' },
                { label: 'قوانين وسيط', value: 'wseet_rules' },
                { label: 'قوانين الاداره', value: 'staff_rules' },
                { label: 'قوانين البائعين', value: 'seller_rules' }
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
